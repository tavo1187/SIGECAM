const request = require('supertest');
const app = require('../server');

describe('Pruebas API SIGECAM', () => {

    test('GET / responde correctamente', async () => {
        const res = await request(app).get('/');

        expect(res.statusCode).toBe(200);
        expect(res.body.mensaje).toBe('Bienvenido a SIGECAM');
    });

    test('POST /api/camaras rechaza datos invalidos', async () => {
        const res = await request(app)
            .post('/api/camaras')
            .send({
                nombre: '',
                ubicacion_id: -1
            });

        expect(res.statusCode).toBe(400);
    });

    test('PUT /api/camaras rechaza ID invalido', async () => {
        const res = await request(app)
            .put('/api/camaras/abc')
            .send({});

        expect(res.statusCode).toBe(400);
    });

    test('DELETE /api/camaras rechaza ID invalido', async () => {
        const res = await request(app)
            .delete('/api/camaras/abc');

        expect(res.statusCode).toBe(400);
    });
test('GET /api/camaras devuelve una lista', async () => {
    const res = await request(app).get('/api/camaras');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
});

test('GET /api/ubicaciones devuelve una lista', async () => {
    const res = await request(app).get('/api/ubicaciones');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
});

test('GET /api/mantenimientos devuelve una lista', async () => {
    const res = await request(app).get('/api/mantenimientos');

    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
});

test('DELETE /api/camaras/9999 devuelve 404', async () => {
    const res = await request(app)
        .delete('/api/camaras/9999');

    expect(res.statusCode).toBe(404);
});
});