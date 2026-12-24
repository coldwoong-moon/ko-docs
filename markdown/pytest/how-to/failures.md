<!-- 원문: https://docs.pytest.org/en/stable/how-to/failures.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트 실패를 처리하는 방법

## 첫 번째(또는 N번째) 실패 후 중단하기

첫 번째(또는 N번째) 실패 후 테스트 과정을 중단하려면 다음과 같이 합니다.

```bash
pytest -x           # stop after first failure
pytest --maxfail=2  # stop after two failures
```

## pytest와 함께 [pdb — The Python Debugger](../../python/library/pdb.md "(python에서)") 사용하기

### 실패 시 [pdb](../../python/library/pdb.md "(python에서)")로 들어가기

Python에는 [pdb](../../python/library/pdb.md "(python에서)")라는 내장 Python 디버거가 있습니다. `pytest`에서는 명령줄 옵션으로 [pdb](../../python/library/pdb.md "(python에서)") 프롬프트에 들어갈 수 있습니다.

```bash
pytest --pdb
```

이렇게 하면 실패(또는 KeyboardInterrupt)할 때마다 Python 디버거가 호출됩니다. 특정 실패 상황을 파악하기 위해 첫 번째로 실패한 테스트에서만 이렇게 하고 싶은 경우가 많습니다.

```bash
pytest -x --pdb   # drop to PDB on first failure, then end test session
pytest --pdb --maxfail=3  # drop to PDB for first three failures
```

실패가 발생할 때마다 예외 정보는 `sys.last_value`, `sys.last_type`, `sys.last_traceback`에 저장됩니다. 대화형으로 사용할 때 이를 이용하면 어떤 디버그 도구로든 사후(postmortem) 디버깅에 들어갈 수 있습니다. 다음과 같이 예외 정보에 직접 접근할 수도 있습니다:

```python
>>> import sys
>>> sys.last_traceback.tb_lineno
42
>>> sys.last_value
AssertionError('assert result == "ok"',)
```

### 테스트 시작 시 [pdb](../../python/library/pdb.md "(python에서)")로 들어가기

`pytest`에서는 명령줄 옵션으로 각 테스트가 시작되자마자 [pdb](../../python/library/pdb.md "(python에서)") 프롬프트에 들어갈 수 있습니다.

```bash
pytest --trace
```

이렇게 하면 모든 테스트가 시작될 때 Python 디버거가 호출됩니다.

### 중단점 설정하기

코드에 중단점을 설정하려면 코드에서 Python 고유의 `import pdb;pdb.set_trace()` 호출을 사용하세요. 그러면 pytest가 그 테스트의 출력 캡처를 자동으로 비활성화합니다.

- 다른 테스트의 출력 캡처는 영향을 받지 않습니다.
- 이미 캡처된 이전의 테스트 출력은 모두 캡처된 출력으로 처리됩니다.
- (`continue` 명령으로) 디버거 세션을 끝내면 출력 캡처가 다시 시작됩니다.

### 내장 breakpoint 함수 사용하기

Python 3.7에는 내장 `breakpoint()` 함수가 도입되었습니다. pytest는 다음과 같은 동작으로 `breakpoint()` 사용을 지원합니다.

> - `breakpoint()`가 호출되고 `PYTHONBREAKPOINT`가 기본값으로 설정되어 있으면, pytest는 시스템 기본 `Pdb` 대신 사용자 지정 내부 PDB 추적 UI를 사용합니다.
> - 테스트가 완료되면 시스템은 다시 시스템 `Pdb` 추적 UI를 기본으로 사용합니다.
> - pytest에 [`--pdb`](../reference/reference.md#cmdoption-pdb)를 전달하면 `breakpoint()`와 실패한 테스트/처리되지 않은 예외 모두에 사용자 지정 내부 Pdb 추적 UI를 사용합니다.
> - [`--pdbcls`](../reference/reference.md#cmdoption-pdbcls)로 사용자 지정 디버거 클래스를 지정할 수 있습니다.

## 오류 처리기(Fault Handler)

버전 5.0에 추가.

[`faulthandler`](../../python/library/faulthandler.md#module-faulthandler "(python에서)") 표준 모듈을 사용하면 세그멘테이션 폴트가 발생했을 때나 타임아웃 후에 Python 트레이스백을 덤프할 수 있습니다.

명령줄에 `-p no:faulthandler`를 지정하지 않는 한 pytest를 실행할 때 이 모듈이 자동으로 활성화됩니다.

또한 [`faulthandler_timeout=X`](../reference/reference.md#confval-faulthandler_timeout) 설정 옵션을 사용하면 테스트가 끝나는 데 `X`초보다 오래 걸릴 때 모든 스레드의 트레이스백을 덤프할 수 있습니다.

참고

이 기능은 외부 [pytest-faulthandler](https://github.com/pytest-dev/pytest-faulthandler) 플러그인에서 통합되었으며, 작은 차이점이 두 가지 있습니다.

- 비활성화하려면 `--no-faulthandler` 대신 `-p no:faulthandler`를 사용합니다. 후자는 모든 플러그인에 사용할 수 있으므로 옵션 하나를 줄일 수 있습니다.
- `--faulthandler-timeout` 명령줄 옵션은 [`faulthandler_timeout`](../reference/reference.md#confval-faulthandler_timeout) 설정 옵션으로 바뀌었습니다. `-o faulthandler_timeout=X`를 사용하면 여전히 명령줄에서 설정할 수 있습니다.

## 발생시킬 수 없는 예외와 처리되지 않은 스레드 예외에 대한 경고

버전 6.2에 추가.

처리되지 않은 예외는 호출자에게 전파될 수 없는 상황에서 발생한 예외입니다. 가장 흔한 경우는 [`__del__`](../../python/reference/datamodel.md#object.__del__ "(python에서)") 구현에서 발생한 예외입니다.

처리되지 않은 스레드 예외는 [`Thread`](../../python/library/threading.md#threading.Thread "(python에서)")에서 발생했지만 처리되지 않아 스레드가 비정상적으로 종료되게 하는 예외입니다.

두 종류의 예외 모두 보통 버그로 간주되지만, 프로그램 자체를 중단시키지는 않으므로 눈에 띄지 않고 지나갈 수 있습니다. pytest는 이런 상황을 감지해 테스트 실행 요약에 표시되는 경고를 냅니다.

명령줄에 `-p no:unraisableexception`(발생시킬 수 없는 예외용)과 `-p no:threadexception`(스레드 예외용) 옵션을 지정하지 않는 한 pytest를 실행할 때 이 플러그인들이 자동으로 활성화됩니다.

[pytest.mark.filterwarnings](../reference/reference.md#pytest-mark-filterwarnings-ref) 마크를 사용해 경고를 선택적으로 끌 수 있습니다. 경고 범주는 [`pytest.PytestUnraisableExceptionWarning`](../reference/reference.md#pytest.PytestUnraisableExceptionWarning "pytest.PytestUnraisableExceptionWarning")과 [`pytest.PytestUnhandledThreadExceptionWarning`](../reference/reference.md#pytest.PytestUnhandledThreadExceptionWarning "pytest.PytestUnhandledThreadExceptionWarning")입니다.
