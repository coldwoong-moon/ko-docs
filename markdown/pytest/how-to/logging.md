<!-- 원문: https://docs.pytest.org/en/stable/how-to/logging.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 로깅을 관리하는 방법

pytest는 `WARNING` 이상 레벨의 로그 메시지를 자동으로 캡처해, 캡처된 stdout과 stderr와 같은 방식으로 실패한 각 테스트의 별도 절에 표시합니다.

옵션 없이 실행하면 다음과 같습니다.

```bash
pytest
```

실패한 테스트가 다음과 같이 표시됩니다.

```pytest
----------------------- Captured stdlog call ----------------------
test_reporting.py    26 WARNING  text going to logger
----------------------- Captured stdout call ----------------------
text going to stdout
----------------------- Captured stderr call ----------------------
text going to stderr
==================== 2 failed in 0.02 seconds =====================
```

기본적으로 캡처된 각 로그 메시지에는 모듈, 줄 번호, 로그 레벨, 메시지가 표시됩니다.

원한다면 특정 형식 옵션을 전달해 로그 형식과 날짜 형식을 logging 모듈이 지원하는 어떤 형식으로든 지정할 수 있습니다.

```bash
pytest --log-format="%(asctime)s %(levelname)s %(message)s" \
        --log-date-format="%Y-%m-%d %H:%M:%S"
```

실패한 테스트가 다음과 같이 표시됩니다.

```pytest
----------------------- Captured stdlog call ----------------------
2010-04-10 14:48:44 WARNING text going to logger
----------------------- Captured stdout call ----------------------
text going to stdout
----------------------- Captured stderr call ----------------------
text going to stderr
==================== 2 failed in 0.02 seconds =====================
```

이 옵션들은 설정 파일로도 사용자 지정할 수 있습니다.

tomlini

```toml
[pytest]
log_format = "%(asctime)s %(levelname)s %(message)s"
log_date_format = "%Y-%m-%d %H:%M:%S"
```

```ini
[pytest]
log_format = %(asctime)s %(levelname)s %(message)s
log_date_format = %Y-%m-%d %H:%M:%S
```

[`--log-disable={logger_name}`](../reference/reference.md#cmdoption-log-disable)으로 특정 로거를 비활성화할 수 있습니다. 이 인수는 여러 번 전달할 수 있습니다.

```bash
pytest --log-disable=main --log-disable=testing
```

또한 다음과 같이 실패한 테스트에서 캡처된 내용(stdout, stderr, 로그)의 보고를 완전히 비활성화할 수도 있습니다.

```bash
pytest --show-capture=no
```

## caplog 픽스처

테스트 안에서 캡처된 로그 메시지의 로그 레벨을 변경할 수 있습니다. `caplog` 픽스처가 이를 지원합니다.

```python
def test_foo(caplog):
    caplog.set_level(logging.INFO)
```

기본적으로 레벨은 루트 로거에 설정되지만, 편의를 위해 어떤 로거의 로그 레벨이든 설정할 수 있습니다.

```python
def test_foo(caplog):
    caplog.set_level(logging.CRITICAL, logger="root.baz")
```

설정한 로그 레벨은 테스트가 끝날 때 자동으로 복원됩니다.

컨텍스트 관리자를 사용해 `with` 블록 안에서 일시적으로 로그 레벨을 변경할 수도 있습니다.

```python
def test_bar(caplog):
    with caplog.at_level(logging.INFO):
        pass
```

이번에도 기본적으로 루트 로거의 레벨이 영향을 받지만, 대신 다음과 같이 어떤 로거의 레벨이든 변경할 수 있습니다.

```python
def test_bar(caplog):
    with caplog.at_level(logging.CRITICAL, logger="root.baz"):
        pass
```

마지막으로 테스트 실행 중 로거로 보낸 모든 로그는 픽스처에서 `logging.LogRecord` 인스턴스와 최종 로그 텍스트 두 가지 형태로 사용할 수 있습니다. 메시지 내용을 검증하고 싶을 때 유용합니다.

```python
def test_baz(caplog):
    func_under_test()
    for record in caplog.records:
        assert record.levelname != "CRITICAL"
    assert "wally" not in caplog.text
```

로그 레코드에서 사용할 수 있는 모든 어트리뷰트는 `logging.LogRecord` 클래스를 참고하세요.

지정한 로거 이름, 심각도, 메시지로 특정 메시지가 기록되었는지 확인하기만 하면 된다면 `record_tuples`를 사용할 수도 있습니다.

```python
def test_foo(caplog):
    logging.getLogger().info("boo %s", "arg")

    assert caplog.record_tuples == [("root", logging.INFO, "boo arg")]
```

`caplog.clear()`를 호출해 테스트에서 캡처된 로그 레코드를 재설정할 수 있습니다.

```python
def test_something_with_clearing_records(caplog):
    some_method_that_creates_log_records()
    caplog.clear()
    your_test_method()
    assert ["Foo"] == [rec.message for rec in caplog.records]
```

`caplog.records` 어트리뷰트에는 현재 단계의 레코드만 들어 있습니다. 따라서 `setup` 단계에서는 준비 로그만 들어 있으며, `call`과 `teardown` 단계도 마찬가지입니다.

다른 단계의 로그에 접근하려면 `caplog.get_records(when)` 메서드를 사용하세요. 예를 들어 특정 픽스처를 사용하는 테스트가 경고를 절대 로깅하지 않게 하려면, 다음과 같이 정리 과정에서 `setup`과 `call` 단계의 레코드를 살펴볼 수 있습니다.

```python
@pytest.fixture
def window(caplog):
    window = create_window()
    yield window
    for when in ("setup", "call"):
        messages = [
            x.message for x in caplog.get_records(when) if x.levelno == logging.WARNING
        ]
        if messages:
            pytest.fail(f"warning messages encountered during testing: {messages}")
```

전체 API는 [`pytest.LogCaptureFixture`](../reference/reference.md#pytest.LogCaptureFixture "pytest.LogCaptureFixture")에서 볼 수 있습니다.

경고

`caplog` 픽스처는 로그를 캡처하기 위해 루트 로거에 핸들러를 추가합니다. 테스트 중에 `logging.config.dictConfig` 등으로 루트 로거를 수정하면 이 핸들러가 제거되어 로그가 캡처되지 않을 수 있습니다. 이를 피하려면 루트 로거 설정이 기존 핸들러에 추가만 하도록 해야 합니다.

## 실시간 로그

[`log_cli`](../reference/reference.md#confval-log_cli) 설정 옵션을 `true`로 설정하면 pytest는 로깅 레코드가 발생하는 대로 콘솔에 직접 출력합니다.

[`--log-cli-level`](../reference/reference.md#cmdoption-log-cli-level)을 전달해 로깅 레벨을 지정하면, 그 레벨 이상의 로그 레코드가 콘솔에 출력됩니다. 이 설정은 [logging 문서](../../python/library/logging.md#levels "(python에서)")에 나오는 로깅 레벨 이름이나 숫자 값을 받습니다.

또한 [`--log-cli-format`](../reference/reference.md#cmdoption-log-cli-format)과 [`--log-cli-date-format`](../reference/reference.md#cmdoption-log-cli-date-format)도 지정할 수 있습니다. 이 옵션들은 [`--log-format`](../reference/reference.md#cmdoption-log-format)과 [`--log-date-format`](../reference/reference.md#cmdoption-log-date-format)에 대응하며 지정하지 않으면 그 값을 기본값으로 사용하지만, 콘솔 로깅 핸들러에만 적용됩니다.

모든 CLI 로그 옵션은 설정 파일에서도 설정할 수 있습니다. 옵션 이름은 다음과 같습니다.

- [`log_cli_level`](../reference/reference.md#confval-log_cli_level)
- [`log_cli_format`](../reference/reference.md#confval-log_cli_format)
- [`log_cli_date_format`](../reference/reference.md#confval-log_cli_date_format)

테스트 스위트 전체의 로깅 호출을 파일에 기록해야 한다면 [`--log-file=/path/to/log/file`](../reference/reference.md#cmdoption-log-file)을 전달할 수 있습니다. 이 로그 파일은 기본적으로 쓰기 모드로 열리므로 테스트 세션마다 덮어써집니다. 대신 추가 모드로 열려면 [`--log-file-mode=a`](../reference/reference.md#cmdoption-log-file-mode)를 전달하면 됩니다. CLI로 전달하든 설정 파일에 선언하든, 로그 파일 위치의 상대 경로는 항상 현재 작업 디렉터리를 기준으로 해석된다는 점에 유의하세요.

[`--log-file-level`](../reference/reference.md#cmdoption-log-file-level)을 전달해 로그 파일의 로깅 레벨을 지정할 수도 있습니다. 이 설정은 [logging 문서](../../python/library/logging.md#levels "(python에서)")에 나오는 로깅 레벨 이름이나 숫자 값을 받습니다.

또한 `--log-format`, [`--log-date-format`](../reference/reference.md#cmdoption-log-date-format)과 같지만 로그 파일 로깅 핸들러에 적용되는 [`--log-file-format`](../reference/reference.md#cmdoption-log-file-format)과 [`--log-file-date-format`](../reference/reference.md#cmdoption-log-file-date-format)도 지정할 수 있습니다.

모든 로그 파일 옵션은 설정 파일에서도 설정할 수 있습니다. 옵션 이름은 다음과 같습니다.

- [`log_file`](../reference/reference.md#confval-log_file)
- [`log_file_mode`](../reference/reference.md#confval-log_file_mode)
- [`log_file_level`](../reference/reference.md#confval-log_file_level)
- [`log_file_format`](../reference/reference.md#confval-log_file_format)
- [`log_file_date_format`](../reference/reference.md#confval-log_file_date_format)

`set_log_path()`를 호출해 log_file 경로를 동적으로 사용자 지정할 수 있습니다. 이 기능은 **실험적**인 것으로 간주합니다. `set_log_path()`는 [`log_file_mode`](../reference/reference.md#confval-log_file_mode) 옵션을 따른다는 점에 유의하세요.

## 색상 사용자 지정하기

컬러 터미널 출력이 활성화되어 있으면 로그 레벨에 색이 입혀집니다. 기본 색상을 바꾸거나 사용자 지정 로그 레벨에 색을 입히는 것은 `add_color_level()`로 지원합니다. 예:

```python
@pytest.hookimpl(trylast=True)
def pytest_configure(config):
    logging_plugin = config.pluginmanager.get_plugin("logging-plugin")

    # Change color on existing log level
    logging_plugin.log_cli_handler.formatter.add_color_level(logging.INFO, "cyan")

    # Add color to a custom log level (a custom log level `SPAM` is already set up)
    logging_plugin.log_cli_handler.formatter.add_color_level(logging.SPAM, "blue")
```

경고

이 기능과 API는 **실험적**인 것으로 간주하며, 사용 중단 공지 없이 릴리스 사이에 바뀔 수 있습니다.

## 릴리스 노트

이 기능은 [pytest-catchlog](https://pypi.org/project/pytest-catchlog) 플러그인을 그대로 대체하는 기능으로 도입되었으며 둘은 서로 충돌합니다. 이 기능을 도입하면서 `pytest-capturelog`와의 하위 호환 API가 제거되었습니다. 그런 이유로 `pytest-catchlog`가 여전히 필요하다면 설정 파일에 다음을 추가해 내부 기능을 비활성화할 수 있습니다.

tomlini

```toml
[pytest]
addopts = ["-p", "no:logging"]
```

```ini
[pytest]
addopts = -p no:logging
```

## pytest 3.4의 호환되지 않는 변경 사항

이 기능은 `3.3`에서 도입되었고, 커뮤니티의 의견을 받아 `3.4`에서 몇 가지 **호환되지 않는 변경**이 있었습니다.

- [`log_level`](../reference/reference.md#confval-log_level) 설정이나 [`--log-level`](../reference/reference.md#cmdoption-log-level) 명령줄 옵션으로 명시적으로 요청하지 않는 한 더 이상 로그 레벨을 변경하지 않습니다. 따라서 사용자가 로거 객체를 직접 설정할 수 있습니다. [`log_level`](../reference/reference.md#confval-log_level)을 설정하면 전역으로 캡처되는 레벨이 설정되므로, 특정 테스트에 이보다 낮은 레벨이 필요하면 `caplog.set_level()` 기능을 사용하세요. 그렇지 않으면 그 테스트는 실패하기 쉽습니다.
- [실시간 로그](#live-logs)는 이제 기본적으로 비활성화되어 있으며, [`log_cli`](../reference/reference.md#confval-log_cli) 설정 옵션을 `true`로 설정해 활성화할 수 있습니다. 활성화하면 각 테스트의 로깅이 보이도록 상세 수준이 높아집니다.
- [실시간 로그](#live-logs)는 이제 `sys.stdout`으로 전송되며, 더 이상 [`-s`](../reference/reference.md#cmdoption-s) 명령줄 옵션이 없어도 동작합니다.

버전 `3.3`의 로깅 동작을 부분적으로 복원하려면 설정 파일에 다음 옵션을 추가하면 됩니다.

tomlini

```toml
[pytest]
log_cli = true
log_level = "NOTSET"
```

```ini
[pytest]
log_cli = true
log_level = NOTSET
```

이 변경으로 이어진 논의에 대한 자세한 내용은 [#3013](https://github.com/pytest-dev/pytest/issues/3013)에서 읽을 수 있습니다.
