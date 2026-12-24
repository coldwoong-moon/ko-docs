<!-- 원문: https://docs.pytest.org/en/stable/how-to/usage.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest를 호출하는 방법

더 보기

[Complete pytest command-line flags reference](../reference/reference.md#command-line-flags)

일반적으로 pytest는 `pytest` 명령으로 호출합니다([pytest를 호출하는 다른 방법](#invoke-other)은 아래를 참고하세요). 이 명령은 현재 디렉터리와 그 하위 디렉터리에서 이름이 `test_*.py` 또는 `*_test.py` 형식인 모든 파일의 모든 테스트를 실행합니다. 더 일반적으로 pytest는 [표준 테스트 탐색 규칙](../explanation/goodpractices.md#test-discovery)을 따릅니다.

## 실행할 테스트 지정하기

pytest는 명령줄이나 파일에서 테스트를 선택하고 실행하는 여러 방법을 지원합니다([파일에서 인수 읽기](#args-from-file)는 아래를 참고하세요).

**모듈의 테스트 실행하기**

```bash
pytest test_mod.py
```

**디렉터리의 테스트 실행하기**

```bash
pytest testing/
```

**키워드 표현식으로 테스트 실행하기**

```bash
pytest -k 'MyClass and not method'
```

이 명령은 *키워드*가 주어진 표현식과 일치하는(대소문자 구분 없음) 테스트를 실행합니다. 테스트의 키워드는 테스트 자신의 이름, 테스트가 속한 파일과 클래스의 이름, 마커의 이름, 그리고 [몇 가지 다른 것](../example/markers.md#keyword-expressions)입니다. 위 예제는 `TestMyClass.test_something`을 실행하지만 `TestMyClass.test_method_simple`은 실행하지 않습니다. Windows에서 실행할 때는 표현식에 `''` 대신 `""`를 사용하세요.

**수집 인수로 테스트 실행하기**

작업 디렉터리를 기준으로 한 모듈 파일 이름을 전달하고, 그 뒤에 `::` 문자로 구분한 클래스 이름과 함수 이름 같은 지정자, 그리고 `[]`로 감싼 매개변수화의 매개변수를 붙입니다.

모듈 안의 특정 테스트를 실행하려면 다음과 같이 합니다.

```bash
pytest tests/test_mod.py::test_func
```

클래스의 모든 테스트를 실행하려면 다음과 같이 합니다.

```bash
pytest tests/test_mod.py::TestClass
```

특정 테스트 메서드를 지정하려면 다음과 같이 합니다.

```bash
pytest tests/test_mod.py::TestClass::test_method
```

테스트의 특정 매개변수화를 지정하려면 다음과 같이 합니다.

```bash
pytest tests/test_mod.py::test_func[x1,y2]
```

**마커 표현식으로 테스트 실행하기**

`@pytest.mark.slow` 데코레이터로 데코레이트한 모든 테스트를 실행하려면 다음과 같이 합니다.

```bash
pytest -m slow
```

`phase` 키워드 인수가 `1`로 설정된 `@pytest.mark.slow(phase=1)` 데코레이터로 데코레이트한 모든 테스트를 실행하려면 다음과 같이 합니다.

```bash
pytest -m "slow(phase=1)"
```

자세한 내용은 [마크](mark.md#mark)를 참고하세요.

**패키지에서 테스트 실행하기**

```bash
pytest --pyargs pkg.testing
```

이 명령은 `pkg.testing`을 임포트하고 그 파일 시스템 위치를 사용해 테스트를 찾고 실행합니다.

**파일에서 인수 읽기**

버전 8.2에 추가.

위의 모든 인수는 `@` 접두사를 사용해 파일에서 읽을 수 있습니다.

```bash
pytest @tests_to_run.txt
```

여기서 `tests_to_run.txt`에는 다음과 같이 한 줄에 하나씩 항목을 적습니다.

```text
tests/test_file.py
tests/test_mod.py::test_func[x1,y2]
tests/test_mod.py::TestClass
-m slow
```

이 파일은 `pytest --collect-only -q`로 생성한 뒤 필요에 따라 수정할 수도 있습니다.

## 버전, 옵션 이름, 환경 변수에 대한 도움말 보기

```bash
pytest --version   # shows where pytest was imported from
pytest --fixtures  # show available builtin function arguments
pytest -h | --help # show help on command line and config file options
```

## 테스트 실행 시간 프로파일링하기

버전 6.0에서 변경.

1.0초를 넘는 테스트 중 가장 느린 10개의 실행 시간 목록을 얻으려면 다음과 같이 합니다.

```bash
pytest --durations=10 --durations-min=1.0
```

기본적으로 pytest는 명령줄에 `-vv`를 전달하지 않는 한 너무 짧은(0.005초 미만) 테스트 실행 시간은 표시하지 않습니다.

## 플러그인 로딩 관리하기

### 플러그인 일찍 로드하기

명령줄에서 [`-p`](../reference/reference.md#cmdoption-p) 옵션을 사용해 (내부 및 외부) 플러그인을 명시적으로 일찍 로드할 수 있습니다:

```python
pytest -p mypluginmodule
```

이 옵션은 `name` 매개변수를 받으며, 다음 중 하나를 쓸 수 있습니다.

- 점으로 구분한 전체 모듈 이름(예: `myproject.plugins`). 이 이름은 임포트할 수 있어야 합니다.
- 플러그인의 엔트리 포인트 이름. 플러그인을 등록할 때 `importlib`에 전달되는 이름입니다. 예를 들어 [pytest-cov](https://pypi.org/project/pytest-cov) 플러그인을 일찍 로드하려면 다음과 같이 합니다:

  ```python
  pytest -p pytest_cov
  ```

### 플러그인 비활성화하기

호출 시점에 특정 플러그인의 로드를 비활성화하려면 [`-p`](../reference/reference.md#cmdoption-p) 옵션을 `no:` 접두사와 함께 사용합니다.

예를 들어 텍스트 파일의 doctest 테스트 실행을 담당하는 `doctest` 플러그인의 로드를 비활성화하려면 pytest를 다음과 같이 호출합니다.

```bash
pytest -p no:doctest
```

## pytest를 호출하는 다른 방법

### `python -m pytest`로 pytest 호출하기

명령줄에서 Python 인터프리터를 통해 테스트를 호출할 수 있습니다.

```text
python -m pytest [...]
```

이는 `python`을 통해 호출하면 현재 디렉터리가 `sys.path`에 추가된다는 점을 제외하면 명령줄 스크립트 `pytest [...]`를 직접 호출하는 것과 거의 같습니다.

### Python 코드에서 pytest 호출하기

Python 코드에서 직접 `pytest`를 호출할 수 있습니다.

```python
retcode = pytest.main()
```

이 코드는 명령줄에서 “pytest”를 호출한 것처럼 동작합니다. [`SystemExit`](../../python/builtins/exceptions.md#SystemExit "(python에서)")를 발생시키지 않고 대신 [종료 코드](../reference/exit-codes.md#exit-codes)를 반환합니다. 인수를 전달하지 않으면 `main`은 프로세스의 명령줄 인수([`sys.argv`](../../python/library/sys.md#sys.argv "(python에서)"))에서 인수를 읽는데, 이는 바람직하지 않을 수 있습니다. 옵션과 인수를 명시적으로 전달할 수 있습니다.

```python
retcode = pytest.main(["-x", "mytestdir"])
```

`pytest.main`에 추가 플러그인을 지정할 수 있습니다.

```python
# content of myinvoke.py
import sys

import pytest

class MyPlugin:
    def pytest_sessionfinish(self):
        print("*** test run reporting finishing")

if __name__ == "__main__":
    sys.exit(pytest.main(["-qq"], plugins=[MyPlugin()]))
```

실행하면 `MyPlugin`이 추가되고 그 훅이 호출된 것을 볼 수 있습니다.

```pytest
$ python myinvoke.py
*** test run reporting finishing
```

참고

`pytest.main()`을 호출하면 테스트와 그 테스트가 임포트하는 모든 모듈이 임포트됩니다. Python 임포트 시스템의 캐싱 메커니즘 때문에 같은 프로세스에서 `pytest.main()`을 다시 호출해도 호출 사이에 이 파일들에 생긴 변경 사항이 반영되지 않습니다. 따라서 (예를 들어 테스트를 다시 실행하기 위해) 같은 프로세스에서 `pytest.main()`을 여러 번 호출하는 것은 권장하지 않습니다.
