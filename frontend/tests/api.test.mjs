import test from "node:test";
import assert from "node:assert/strict";
import { api } from "../src/api.js";

function mockFetch(impl) {
    const originalFetch = globalThis.fetch;
    globalThis.fetch = impl;
    return () => {
        globalThis.fetch = originalFetch;
    };
}

test("GET trả về dữ liệu JSON và không gửi Content-Type", async () => {
    let calledUrl;
    let calledOptions;
    const restore = mockFetch(async (url, options) => {
        calledUrl = url;
        calledOptions = options;
        return new Response(JSON.stringify([{ code: "INT2204" }]), {
            status: 200,
            headers: { "Content-Type": "application/json" },
        });
    });

    try {
        const data = await api("/courses");
        assert.equal(calledUrl, "http://127.0.0.1:8000/courses");
        assert.equal(calledOptions.method, "GET");
        assert.deepEqual(calledOptions.headers, {});
        assert.deepEqual(data, [{ code: "INT2204" }]);
    } finally {
        restore();
    }
});

test("POST gửi body JSON với header Content-Type", async () => {
    let calledOptions;
    const restore = mockFetch(async (_url, options) => {
        calledOptions = options;
        return new Response(JSON.stringify({ message: "Dang ky thanh cong" }), {
            status: 201,
        });
    });

    try {
        const payload = { student_id: "22000004", class_section_id: "WEB-01" };
        const data = await api("/enrollments", { method: "POST", body: payload });
        assert.equal(calledOptions.method, "POST");
        assert.deepEqual(calledOptions.headers, { "Content-Type": "application/json" });
        assert.equal(calledOptions.body, JSON.stringify(payload));
        assert.deepEqual(data, { message: "Dang ky thanh cong" });
    } finally {
        restore();
    }
});

test("DELETE 204 trả về null", async () => {
    const restore = mockFetch(async () => new Response(null, { status: 204 }));

    try {
        const data = await api("/enrollments/22000004/WEB-01", { method: "DELETE" });
        assert.equal(data, null);
    } finally {
        restore();
    }
});

test("HTTP error với detail dạng chuỗi ném lỗi có status", async () => {
    const restore = mockFetch(
        async () =>
            new Response(JSON.stringify({ detail: "Lop hoc phan da het cho" }), {
                status: 409,
            }),
    );

    try {
        await assert.rejects(
            () => api("/enrollments", { method: "POST", body: {} }),
            (err) => {
                assert.equal(err.status, 409);
                assert.match(err.message, /HTTP 409: Lop hoc phan da het cho/);
                return true;
            },
        );
    } finally {
        restore();
    }
});

test("HTTP 422 với detail dạng mảng gộp các msg", async () => {
    const restore = mockFetch(
        async () =>
            new Response(
                JSON.stringify({
                    detail: [{ msg: "field required" }, { msg: "invalid value" }],
                }),
                { status: 422 },
            ),
    );

    try {
        await assert.rejects(
            () => api("/enrollments", { method: "POST", body: {} }),
            (err) => {
                assert.equal(err.status, 422);
                assert.match(err.message, /HTTP 422: field required; invalid value/);
                return true;
            },
        );
    } finally {
        restore();
    }
});

test("Phản hồi không phải JSON ném lỗi rõ ràng", async () => {
    const restore = mockFetch(
        async () => new Response("<html>Bad Gateway</html>", { status: 502 }),
    );

    try {
        await assert.rejects(
            () => api("/sections"),
            /HTTP 502: phản hồi không phải JSON\./,
        );
    } finally {
        restore();
    }
});

test("Lỗi mạng ném thông báo kiểm tra Backend/CORS", async () => {
    const restore = mockFetch(async () => {
        throw new TypeError("Failed to fetch");
    });

    try {
        await assert.rejects(
            () => api("/courses"),
            /Không nhận được phản hồi API/,
        );
    } finally {
        restore();
    }
});

test("AbortError được ném lại nguyên vẹn", async () => {
    const abortErr = new Error("Aborted");
    abortErr.name = "AbortError";
    const restore = mockFetch(async () => {
        throw abortErr;
    });

    try {
        await assert.rejects(
            () => api("/courses"),
            (err) => err.name === "AbortError",
        );
    } finally {
        restore();
    }
});
