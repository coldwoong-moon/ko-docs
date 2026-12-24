<!-- 원문: https://pytest-asyncio.readthedocs.io/en/stable/reference/configuration.html | pytest-asyncio 1.5.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설정

## asyncio_default_fixture_loop_scope

비동기 픽스처의 기본 이벤트 루프 스코프를 결정합니다. 이 설정 옵션을 설정하지 않으면 픽스처 스코프가 기본값이 됩니다. pytest-asyncio의 향후 버전에서는 설정하지 않았을 때의 기본값이 `function`이 될 예정입니다. 사용할 수 있는 값은 `function`, `class`, `module`, `package`, `session`, `fixture-scope`입니다. 값을 `fixture-scope`로 설정하면 각 비동기 픽스처가 자신의 스코프와 일치하는 스코프의 이벤트 루프를 사용합니다.

## asyncio_default_test_loop_scope

비동기 테스트의 기본 이벤트 루프 스코프를 결정합니다. 이 설정 옵션을 설정하지 않으면 함수 스코프가 기본값이 됩니다. 사용할 수 있는 값은 `function`, `class`, `module`, `package`, `session`입니다.

## asyncio_debug

비동기 테스트와 픽스처가 사용하는 기본 이벤트 루프에서 [asyncio 디버그 모드](https://docs.python.org/3/library/asyncio-dev.html#debug-mode)를 활성화합니다.

디버그 모드는 [설정 파일](https://docs.pytest.org/en/latest/reference/customize.html)의 `asyncio_debug` 설정 옵션으로 지정할 수 있습니다.

```ini
# pytest.ini
[pytest]
asyncio_debug = true
```

이 값은 `--asyncio-debug` 명령줄 옵션으로도 설정할 수 있습니다.

```bash
$ pytest tests --asyncio-debug
```

기본적으로 asyncio 디버그 모드는 비활성화되어 있습니다.

## asyncio_mode

pytest-asyncio 모드는 [설정 파일](https://docs.pytest.org/en/latest/reference/customize.html)의 `asyncio_mode` 설정 옵션으로 지정할 수 있습니다.

```ini
# pytest.ini
[pytest]
asyncio_mode = auto
```

이 값은 `--asyncio-mode` 명령줄 옵션으로도 설정할 수 있습니다.

```bash
$ pytest tests --asyncio-mode=strict
```

pytest 설정 파일과 명령줄 옵션 모두에 asyncio 모드를 설정하면 명령줄 옵션이 우선합니다. asyncio 모드를 지정하지 않으면 strict가 기본 모드입니다.
