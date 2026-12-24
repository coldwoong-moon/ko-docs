<!-- 원문: https://docs.pytest.org/en/stable/explanation/pythonpath.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest 임포트 메커니즘과 `sys.path`/`PYTHONPATH`

## 임포트 모드

테스트 프레임워크인 pytest는 테스트 모듈과 `conftest.py` 파일을 실행하기 위해 임포트해야 합니다.

Python에서 파일을 임포트하는 것은 간단하지 않은 과정이므로, 임포트 과정의 일부 측면을 [`--import-mode`](../reference/reference.md#cmdoption-import-mode) 명령줄 플래그로 제어할 수 있습니다. 이 플래그에는 다음 값을 사용할 수 있습니다.

- `prepend`(기본값): 각 모듈이 들어 있는 디렉터리 경로가 아직 없다면 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")의 *맨 앞*에 삽입한 다음, [`importlib.import_module`](../../python/library/importlib.md#importlib.import_module "(python에서)") 함수로 임포트합니다.

  테스트가 들어 있는 디렉터리에 `__init__.py` 파일을 추가해 테스트 모듈을 패키지로 구성하는 것을 강력히 권장합니다. 이렇게 하면 테스트가 정식 Python 패키지의 일부가 되어 pytest가 전체 이름을 결정할 수 있습니다(예를 들어 `tests.core` 패키지 안의 `test_core.py`는 `tests.core.test_core`).

  테스트 디렉터리 트리가 패키지로 구성되어 있지 않으면 각 테스트 파일의 이름이 다른 테스트 파일과 겹치지 않아야 합니다. 그렇지 않으면 pytest가 같은 이름의 테스트 두 개를 발견했을 때 오류를 발생시킵니다.

  이는 Python 2를 아직 지원하던 때부터 있던 고전적인 메커니즘입니다.

- `append`: 각 모듈이 들어 있는 디렉터리가 아직 없다면 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")의 끝에 추가하고, [`importlib.import_module`](../../python/library/importlib.md#importlib.import_module "(python에서)")로 임포트합니다.

  이 모드에서는 테스트 대상 패키지의 임포트 루트가 같더라도 설치된 버전의 패키지에 대해 테스트 모듈을 실행하기가 더 쉽습니다. 예를 들면 다음과 같습니다.

  ```python
  testing/__init__.py
  testing/test_pkg_under_test.py
  pkg_under_test/
  ```

  [`--import-mode=append`](../reference/reference.md#cmdoption-import-mode)를 사용하면 테스트가 설치된 버전의 `pkg_under_test`에 대해 실행되지만, `prepend`를 사용하면 로컬 버전을 가져옵니다. 이런 혼란 때문에 [src 레이아웃](goodpractices.md#src-layout)을 사용하도록 권장합니다.

  `prepend`와 마찬가지로, 임포트한 뒤 모듈이 [`sys.modules`](../../python/library/sys.md#sys.modules "(python에서)")에 들어가므로 테스트 디렉터리 트리가 패키지로 구성되어 있지 않으면 테스트 모듈 이름이 고유해야 합니다.

- `importlib`: 이 모드는 [`importlib`](../../python/library/importlib.md#module-importlib "(python에서)")이 제공하는 더 세밀한 제어 메커니즘을 사용해 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")를 변경하지 않고 테스트 모듈을 임포트합니다.

  이 모드의 장점:

  - pytest가 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")를 전혀 변경하지 않습니다.
  - 테스트 모듈 이름이 고유할 필요가 없습니다. pytest가 `rootdir`을 바탕으로 고유한 이름을 자동으로 생성합니다.

  단점:

  - 테스트 모듈이 서로 임포트할 수 없습니다.
  - 테스트 디렉터리에 있는 테스트 유틸리티 모듈(예: 테스트 관련 함수/클래스가 들어 있는 `tests.helpers` 모듈)은 임포트할 수 없습니다. 이 경우 테스트 유틸리티 모듈을 애플리케이션/라이브러리 코드와 함께 두는 것을 권장합니다(예: `app.testing.helpers`).

    중요: 여기서 “테스트 유틸리티 모듈”이란 다른 테스트가 직접 임포트하는 함수/클래스를 뜻합니다. 픽스처는 포함되지 않습니다. 픽스처는 테스트 모듈과 함께 `conftest.py` 파일에 두어야 하며 pytest가 자동으로 탐색합니다.

  동작 방식은 다음과 같습니다.

  1. `tests/core/test_models.py` 같은 모듈 경로가 주어지면 `tests.core.test_models` 같은 표준 이름을 도출해 임포트를 시도합니다.

     테스트 모듈이 아닌 경우 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")를 통해 접근할 수 있으면 이 단계가 성공합니다. 예를 들어 `.env/lib/site-packages/app/core.py`는 `app.core`로 임포트할 수 있습니다. 이는 플러그인이 테스트가 아닌 모듈을 임포트할 때(예: doctest) 일어납니다.

     이 단계가 성공하면 모듈을 반환합니다.

     테스트 모듈의 경우 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")에서 접근할 수 없으면 이 단계가 실패합니다.
  2. 앞 단계가 실패하면 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")를 변경하지 않고 임포트할 수 있는 `importlib` 기능을 사용해 모듈을 직접 임포트합니다.

     Python에서는 모듈이 [`sys.modules`](../../python/library/sys.md#sys.modules "(python에서)")에도 있어야 하므로, pytest는 `rootdir`을 기준으로 한 상대 위치를 바탕으로 고유한 이름을 도출해 모듈을 [`sys.modules`](../../python/library/sys.md#sys.modules "(python에서)")에 추가합니다.

     예를 들어 `tests/core/test_models.py`는 결국 `tests.core.test_models` 모듈로 임포트됩니다.

  버전 6.0에 추가.

참고

처음에는 향후 릴리스에서 `importlib`을 기본값으로 만들 계획이었습니다. 하지만 이 모드에도 나름의 단점이 있다는 것이 분명해졌으므로 당분간 기본값은 `prepend`로 유지됩니다.

참고

기본적으로 pytest는 네임스페이스 패키지를 자동으로 해석하려 하지 않지만, [`consider_namespace_packages`](../reference/reference.md#confval-consider_namespace_packages) 설정 변수로 이를 변경할 수 있습니다.

더 보기

[`pythonpath`](../reference/reference.md#confval-pythonpath) 설정 변수.

[`consider_namespace_packages`](../reference/reference.md#confval-consider_namespace_packages) 설정 변수.

[테스트 배치 구조 선택하기](goodpractices.md#test-layout).

## `prepend`와 `append` 임포트 모드 시나리오

다음은 `prepend`나 `append` 임포트 모드를 사용할 때 pytest가 테스트 모듈이나 `conftest.py` 파일을 임포트하기 위해 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")를 변경해야 하는 시나리오와, 그 때문에 사용자가 겪을 수 있는 문제의 목록입니다.

### 패키지 안의 테스트 모듈/`conftest.py` 파일

다음과 같은 파일 및 디렉터리 구조를 살펴보세요:

```python
root/
|- foo/
   |- __init__.py
   |- conftest.py
   |- bar/
      |- __init__.py
      |- tests/
         |- __init__.py
         |- test_foo.py
```

다음을 실행하면

```bash
pytest root/
```

pytest는 `foo/bar/tests/test_foo.py`를 찾고, 같은 디렉터리에 `__init__.py` 파일이 있으므로 이 파일이 패키지의 일부라는 것을 알아냅니다. 그런 다음 패키지 *루트*(이 경우 `foo/`)를 찾기 위해 `__init__.py` 파일이 있는 마지막 디렉터리를 찾을 때까지 위쪽으로 탐색합니다. 모듈을 로드하기 위해, `test_foo.py`를 `foo.bar.tests.test_foo` *모듈*로 로드할 수 있도록 (아직 없다면) `root/`를 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")의 맨 앞에 삽입합니다.

`conftest.py` 파일에도 같은 로직이 적용되어 `foo.conftest` 모듈로 임포트됩니다.

테스트가 패키지 안에 있을 때 전체 패키지 이름을 유지하는 것은 문제를 피하고 테스트 모듈의 이름이 중복될 수 있게 하는 데 중요합니다. 이 내용은 [Python 테스트 탐색 규약](goodpractices.md#test-discovery)에서도 자세히 다룹니다.

### 독립 테스트 모듈/`conftest.py` 파일

다음과 같은 파일 및 디렉터리 구조를 살펴보세요:

```python
root/
|- foo/
   |- conftest.py
   |- bar/
      |- tests/
         |- test_foo.py
```

다음을 실행하면

```bash
pytest root/
```

pytest는 `foo/bar/tests/test_foo.py`를 찾고, 같은 디렉터리에 `__init__.py` 파일이 없으므로 이 파일이 패키지의 일부가 아니라는 것을 알아냅니다. 그런 다음 `test_foo.py`를 `test_foo` *모듈*로 임포트하기 위해 `root/foo/bar/tests`를 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")에 추가합니다. `conftest.py` 파일도 마찬가지로 `root/foo`를 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")에 추가해 `conftest`로 임포트합니다.

이런 이유로 이 구조에서는 같은 이름의 테스트 모듈을 둘 수 없습니다. 모두 전역 임포트 네임스페이스로 임포트되기 때문입니다.

이 내용도 [Python 테스트 탐색 규약](goodpractices.md#test-discovery)에서 자세히 다룹니다.

## `pytest`와 `python -m pytest` 호출 비교

`python -m pytest [...]` 대신 `pytest [...]`로 pytest를 실행해도 동작은 거의 같습니다. 다만 `python -m pytest [...]`로 실행하면 현재 디렉터리가 [`sys.path`](../../python/library/sys.md#sys.path "(python에서)")에 추가됩니다. 이는 표준 `python` 동작입니다.

[python -m pytest로 pytest 호출하기](../how-to/usage.md#invoke-python)도 참고하세요.
