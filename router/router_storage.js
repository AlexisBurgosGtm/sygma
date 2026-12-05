const express = require('express');
const router = express.Router();
const multer = require('multer');
const storage = require('../services/webdavStorage');
const superUser = require('../services/superUser');
const settingsGlobal = require('../services/settingsGlobal');
const pcloudDirect = require('../services/pcloudDirectUpload');

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 12 * 1024 * 1024,
    },
});

function sendError(res, err, fallbackMessage) {
    const msg = String(err && err.message ? err.message : '');
    const isConflict = /409|Conflict/i.test(msg);
    const status = err.code === 'NOT_FOUND'
        ? 404
        : (err.code === 'STORAGE_AUTH'
            ? 401
            : (err.code === 'STORAGE_UNAVAILABLE' || err.code === 'STORAGE_CONFIG'
                ? 503
                : (isConflict || err.code === 'STORAGE_CONFLICT'
                    ? 409
                    : (err.code === 'INVALID_HEX' || err.code === 'INVALID_PATH' || err.code === 'INVALID_FILENAME' || err.code === 'INVALID_FILE' || err.code === 'UPLOAD_PARSE' ? 400 : 500))));

    const body = {
        ok: false,
        error: err.message || (isConflict
            ? 'El archivo ya existe en el almacenamiento; no se pudo reemplazar. Intente de nuevo.'
            : (fallbackMessage || 'error')),
        code: isConflict ? 'STORAGE_CONFLICT' : (err.code || 'ERROR'),
    };
    if (err && err.api_base) body.api_base = err.api_base;
    if (err && err.hint) body.hint = err.hint;
    if (err && err.pcloud_result != null) body.pcloud_result = err.pcloud_result;
    res.status(status).send(body);
}

function multerSingle(fieldName) {
    return (req, res, next) => {
        upload.single(fieldName)(req, res, (err) => {
            if (!err) return next();
            console.error('[storage/upload-file] multer', err.message || err);
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).send({
                    ok: false,
                    error: 'Archivo demasiado grande. Maximo 10MB por foto.',
                    code: 'FILE_TOO_LARGE',
                });
            }
            return res.status(400).send({
                ok: false,
                error: err.message || 'No se pudo leer el archivo enviado',
                code: 'UPLOAD_PARSE',
            });
        });
    };
}

router.post('/upload', async (req, res) => {
    try {
        const { hex, filename, folder, remote_path, overwrite } = req.body || {};

        if (!hex) {
            return res.status(400).send({ ok: false, error: 'hex requerido', code: 'INVALID_HEX' });
        }

        if (!filename && !remote_path) {
            return res.status(400).send({ ok: false, error: 'filename o remote_path requerido', code: 'INVALID_FILENAME' });
        }

        const result = await storage.uploadFromHex({
            hex,
            filename,
            folder,
            remote_path,
            overwrite,
        });

        res.send({
            ok: true,
            ...result,
        });
    } catch (err) {
        console.error('[storage/upload]', err.message);
        sendError(res, err, 'No se pudo subir el archivo');
    }
});

router.post('/direct-upload-init', async (req, res) => {
    try {
        const { token, filename, folder, remote_path, overwrite } = req.body || {};
        if (!token) {
            return res.status(401).send({ ok: false, error: 'token requerido', code: 'UNAUTHORIZED' });
        }

        const directEnabled = await settingsGlobal.isSubidaFotosDirectaEnabled(token);
        if (!directEnabled) {
            return res.status(403).send({
                ok: false,
                error: 'Subida directa desactivada. En SETTINGS use SUBIDA FOTOS DIRECTA/NORMAL = SI.',
                code: 'DIRECT_UPLOAD_DISABLED',
            });
        }

        if (!filename && !remote_path) {
            return res.status(400).send({ ok: false, error: 'filename o remote_path requerido', code: 'INVALID_FILENAME' });
        }

        const session = await pcloudDirect.createDirectUploadSession({
            filename,
            folder,
            remote_path,
            overwrite,
        });

        res.send({
            ok: true,
            api_base: pcloudDirect.getPcloudApiBase(),
            ...session,
        });
    } catch (err) {
        console.error('[storage/direct-upload-init]', err.message || err);
        sendError(res, err, 'No se pudo preparar la subida directa');
    }
});

router.post('/upload-file', multerSingle('file'), async (req, res) => {
    try {
        const { filename, folder, remote_path, overwrite } = req.body || {};

        if (!req.file || !req.file.buffer) {
            return res.status(400).send({ ok: false, error: 'file requerido', code: 'INVALID_FILE' });
        }

        if (!filename && !remote_path && !req.file.originalname) {
            return res.status(400).send({ ok: false, error: 'filename o remote_path requerido', code: 'INVALID_FILENAME' });
        }

        const result = await storage.uploadFromBuffer({
            buffer: req.file.buffer,
            filename: filename || req.file.originalname,
            folder,
            remote_path,
            overwrite: storage.parseOverwriteFlag(overwrite),
        });

        res.send({
            ok: true,
            ...result,
        });
    } catch (err) {
        console.error('[storage/upload-file]', err.message || err);
        sendError(res, err, 'No se pudo subir el archivo');
    }
});

router.get('/file', async (req, res) => {
    try {
        const remotePath = req.query.path || req.query.remote_path;
        if (!remotePath) {
            return res.status(400).send('path requerido');
        }

        const { buffer, mime_type, remote_path } = await storage.readFile(remotePath);

        res.setHeader('Content-Type', mime_type);
        res.setHeader('Content-Length', buffer.length);
        res.setHeader('Cache-Control', 'private, max-age=300');
        const fname = remote_path.split('/').pop() || 'archivo';
        const asDownload = String(req.query.download || '') === '1';
        res.setHeader('Content-Disposition', `${asDownload ? 'attachment' : 'inline'}; filename="${fname}"`);
        res.send(buffer);
    } catch (err) {
        console.error('[storage/file GET]', err.message);
        if (err.code === 'NOT_FOUND') {
            return res.status(404).send('Archivo no encontrado');
        }
        res.status(500).send('error');
    }
});

router.post('/file', async (req, res) => {
    try {
        const { remote_path, as_base64 } = req.body || {};
        if (!remote_path) {
            return res.status(400).send({ ok: false, error: 'remote_path requerido', code: 'INVALID_PATH' });
        }

        const file = await storage.readFile(remote_path);

        if (as_base64) {
            return res.send({
                ok: true,
                remote_path: file.remote_path,
                mime_type: file.mime_type,
                size: file.size,
                is_image: file.is_image,
                data_base64: file.buffer.toString('base64'),
            });
        }

        res.send({
            ok: true,
            remote_path: file.remote_path,
            mime_type: file.mime_type,
            size: file.size,
            is_image: file.is_image,
            view_url: `/storage/file?path=${encodeURIComponent(file.remote_path)}`,
        });
    } catch (err) {
        console.error('[storage/file POST]', err.message);
        sendError(res, err, 'No se pudo leer el archivo');
    }
});

function sendHealth(res, report, err, fallback) {
    if (err) {
        console.error(fallback, err.message || err);
        return res.status(503).send({
            ok: false,
            error: err.message || fallback,
            code: err.code || 'HEALTH_CHECK_FAILED',
        });
    }
    const status = report && report.ok ? 200 : 503;
    res.status(status).send({
        ok: !!(report && report.ok),
        ...report,
    });
}

/** Prueba conectividad WebDAV (modo normal: cliente → servicio → WebDAV, o prueba directa del endpoint DAV). */
router.get('/health/webdav', async (req, res) => {
    try {
        const report = await storage.probeWebdavUploadHealth();
        sendHealth(res, report);
    } catch (err) {
        sendHealth(res, null, err, '[storage/health/webdav]');
    }
});

/** Prueba subida interna del servicio (uploadFromBuffer como /storage/upload-file). */
router.get('/health/servicio', async (req, res) => {
    try {
        const report = await storage.probeServerUploadHealth();
        sendHealth(res, report);
    } catch (err) {
        sendHealth(res, null, err, '[storage/health/servicio]');
    }
});

/** Prueba subida directa (init + uploadfile pCloud, sin TOKEN de la app). */
router.get('/health/directa', async (req, res) => {
    try {
        const report = await pcloudDirect.probeDirectUploadHealth();
        sendHealth(res, report);
    } catch (err) {
        sendHealth(res, null, err, '[storage/health/directa]');
    }
});

router.post('/test-webdav', async (req, res) => {
    try {
        const report = await storage.runWebdavSelfTest();
        res.send({
            ok: true,
            report,
        });
    } catch (err) {
        console.error('[storage/test-webdav]', err.message || err);
        sendError(res, err, 'No se pudo ejecutar la prueba WebDAV');
    }
});

router.post('/status', async (req, res) => {
    try {
        const probe = await storage.probeWebdavConnection();

        res.send({
            ok: probe.ok,
            connected: probe.webdav_active,
            folder_xelasol: probe.ok,
            recommended_server: probe.recommended_server,
            checks: probe.checks,
            diagnose: probe.diagnose,
            default_folder: storage.DEFAULT_FOLDER,
        });
    } catch (err) {
        console.error('[storage/status]', err.message);
        sendError(res, err, 'Almacenamiento no disponible');
    }
});

router.post('/list-photos', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    try {
        const photos = await storage.listPhotos({
            folders: ['/XELASOL', storage.DEFAULT_FOLDER],
        });
        const months = storage.groupPhotosByMonth(photos).map((m) => ({
            year: m.year,
            month: m.month,
            key: m.key,
            count: m.count,
            size: m.size,
            size_mb: Number((m.size / (1024 * 1024)).toFixed(2)),
        }));
        res.send({
            ok: true,
            total: photos.length,
            total_size: photos.reduce((acc, p) => acc + (Number(p.size) || 0), 0),
            months,
        });
    } catch (err) {
        console.error('[storage/list-photos]', err.message);
        sendError(res, err, 'No se pudieron leer las fotos');
    }
});

router.post('/delete-photos-month', async (req, res) => {
    if (!superUser.requireSuper(req, res)) return;
    try {
        const year = Number(req.body && req.body.year);
        const month = Number(req.body && req.body.month);
        if (!year || month < 1 || month > 12) {
            return res.status(400).send({ ok: false, error: 'Mes y año requeridos', code: 'INVALID_MONTH' });
        }

        const photos = await storage.listPhotos({
            folders: ['/XELASOL', storage.DEFAULT_FOLDER],
        });
        const targets = photos
            .filter((p) => Number(p.year) === year && Number(p.month) === month)
            .map((p) => p.path);

        const result = await storage.deleteMany(targets);
        res.send({
            ok: true,
            year,
            month,
            found: targets.length,
            ...result,
        });
    } catch (err) {
        console.error('[storage/delete-photos-month]', err.message);
        sendError(res, err, 'No se pudieron eliminar las fotos del mes');
    }
});

router.post('/delete', async (req, res) => {
    try {
        const { filename, folder, remote_path } = req.body || {};

        if (!filename && !remote_path) {
            return res.status(400).send({ ok: false, error: 'filename o remote_path requerido', code: 'INVALID_FILENAME' });
        }

        const result = await storage.deleteFile({
            filename,
            folder,
            remote_path,
        });

        res.send(result);
    } catch (err) {
        console.error('[storage/delete]', err.message);
        sendError(res, err, 'No se pudo eliminar el archivo');
    }
});

module.exports = router;
