<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/how-to-guides/change_default_test_loop.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모든 테스트의 기본 이벤트 루프 스코프를 변경하는 방법

[asyncio_default_test_loop_scope](../reference/configuration.md#configuration-asyncio-default-test-loop-scope) 설정 옵션은 비동기 테스트의 기본 이벤트 루프 스코프를 설정합니다. 다음 코드 조각은 모든 테스트가 기본적으로 세션 스코프 루프에서 실행되도록 설정합니다.

pytest.inipyproject.tomlsetup.cfg

```ini
[pytest]
asyncio_default_test_loop_scope = session
```

```toml
[tool.pytest.ini_options]
asyncio_default_test_loop_scope = "session"
```

```ini
[tool:pytest]
asyncio_default_test_loop_scope = session
```

사용할 수 있는 다른 스코프는 [asyncio_default_test_loop_scope](../reference/configuration.md#configuration-asyncio-default-test-loop-scope)를 참고하세요.
