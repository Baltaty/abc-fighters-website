const url = process.env.TEST_DATABASE_URL ?? "postgres://postgres@localhost:54329/abc_test";
if (!/_test\b/.test(url)) throw new Error("TEST_DATABASE_URL doit pointer vers une base *_test.");
process.env.DATABASE_URL = url;
delete process.env.DATABASE_URL_POOLED;
