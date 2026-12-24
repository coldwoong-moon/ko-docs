<!-- 원문: https://docs.pytest.org/en/stable/how-to/tmp_path.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 테스트에서 임시 디렉터리와 파일을 사용하는 방법

## `tmp_path` 픽스처

각 테스트 함수마다 고유한 임시 디렉터리를 제공하는 `tmp_path` 픽스처를 사용할 수 있습니다.

`tmp_path`는 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 객체입니다. 다음은 테스트에서 사용하는 예입니다.

```python
# content of test_tmp_path.py
CONTENT = "content"

def test_create_file(tmp_path):
    d = tmp_path / "sub"
    d.mkdir()
    p = d / "hello.txt"
    p.write_text(CONTENT, encoding="utf-8")
    assert p.read_text(encoding="utf-8") == CONTENT
    assert len(list(tmp_path.iterdir())) == 1
    assert 0
```

값을 보기 위해 넣은 마지막 `assert 0` 줄을 제외하면 이 테스트는 통과합니다.

```pytest
$ pytest test_tmp_path.py
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project
collected 1 item

test_tmp_path.py F                                                   [100%]

================================= FAILURES =================================
_____________________________ test_create_file _____________________________

tmp_path = PosixPath('PYTEST_TMPDIR/test_create_file0')

    def test_create_file(tmp_path):
        d = tmp_path / "sub"
        d.mkdir()
        p = d / "hello.txt"
        p.write_text(CONTENT, encoding="utf-8")
        assert p.read_text(encoding="utf-8") == CONTENT
        assert len(list(tmp_path.iterdir())) == 1
>       assert 0
E       assert 0

test_tmp_path.py:11: AssertionError
========================= short test summary info ==========================
FAILED test_tmp_path.py::test_create_file - assert 0
============================ 1 failed in 0.12s =============================
```

기본적으로 `pytest`는 최근 3번의 `pytest` 호출에 대한 임시 디렉터리를 보존합니다. 동시 실행마다 기본 임시 디렉터리가 고유하도록 설정하면 같은 테스트 함수를 동시에 호출하는 것도 지원합니다. 자세한 내용은 [임시 디렉터리 위치와 보존](#temporary-directory-location-and-retention)을 참고하세요.

## `tmp_path_factory` 픽스처

`tmp_path_factory`는 세션 스코프 픽스처로, 다른 픽스처나 테스트에서 임의의 임시 디렉터리를 만드는 데 사용할 수 있습니다.

예를 들어 테스트 스위트에 절차적으로 생성되는 큰 이미지가 디스크에 필요하다고 해 보겠습니다. 이미지를 사용하는 테스트마다 같은 이미지를 자신의 `tmp_path`에 계산하는 대신, 세션당 한 번만 생성해 시간을 절약할 수 있습니다.

```python
# contents of conftest.py
import pytest

@pytest.fixture(scope="session")
def image_file(tmp_path_factory):
    img = compute_expensive_image()
    fn = tmp_path_factory.mktemp("data") / "img.png"
    img.save(fn)
    return fn

# contents of test_image.py
def test_histogram(image_file):
    img = load_image(image_file)
    # compute and test histogram
```

자세한 내용은 [tmp_path_factory API](../reference/reference.md#tmp-path-factory-factory-api)를 참고하세요.

## `tmpdir`과 `tmpdir_factory` 픽스처

`tmpdir`과 `tmpdir_factory` 픽스처는 `tmp_path`와 `tmp_path_factory`와 비슷하지만 표준 [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(python에서)") 객체 대신 레거시 [py.path.local](https://py.readthedocs.io/en/latest/path.html) 객체를 사용하거나 반환합니다.

참고

요즘에는 `tmp_path`와 `tmp_path_factory`를 사용하는 것이 좋습니다.

오래된 코드베이스를 현대화하는 데 도움이 되도록 legacypath 플러그인을 비활성화한 상태로 pytest를 실행할 수 있습니다.

```bash
pytest -p no:legacypath
```

이렇게 하면 레거시 경로를 사용하는 테스트에서 오류가 발생합니다. 설정 파일의 [`addopts`](../reference/reference.md#confval-addopts) 매개변수에 포함해 영구적으로 설정할 수도 있습니다.

자세한 내용은 [`tmpdir`](../reference/reference.md#std-fixture-tmpdir), [`tmpdir_factory`](../reference/reference.md#std-fixture-tmpdir_factory) API를 참고하세요.

## 임시 디렉터리 위치와 보존

[`tmp_path`](../reference/reference.md#std-fixture-tmp_path) 픽스처와 (이제 사용 중단된) [`tmpdir`](../reference/reference.md#std-fixture-tmpdir) 픽스처가 반환하는 임시 디렉터리는 기본 임시 디렉터리 아래에 자동으로 만들어지며, 구조는 [`--basetemp`](../reference/reference.md#cmdoption-basetemp) 옵션에 따라 달라집니다.

- 기본적으로([`--basetemp`](../reference/reference.md#cmdoption-basetemp) 옵션을 설정하지 않으면) 임시 디렉터리는 다음 템플릿을 따릅니다.

  ```text
  {temproot}/pytest-of-{user}/pytest-{num}/{testname}/
  ```

  각 항목의 의미는 다음과 같습니다.

  - `{temproot}`는 [`tempfile.gettempdir()`](../../python/library/tempfile.md#tempfile.gettempdir "(python에서)")이 결정하는 시스템 임시 디렉터리입니다. [`PYTEST_DEBUG_TEMPROOT`](../reference/reference.md#envvar-PYTEST_DEBUG_TEMPROOT) 환경 변수로 재정의할 수 있습니다.
  - `{user}`는 테스트를 실행하는 사용자 이름입니다.
  - `{num}`은 테스트 스위트를 실행할 때마다 증가하는 숫자입니다.
  - `{testname}`은 [`현재 테스트의 이름`](../reference/reference.md#pytest.nodes.Node.name "_pytest.nodes.Node.name")에서 문제가 될 문자를 정리한 것입니다.

  자동으로 증가하는 `{num}` 자리표시자는 기본적인 보존 기능을 제공하며, 이전 테스트 실행의 기존 결과가 무턱대고 제거되지 않게 합니다. 기본적으로 최근 3개의 임시 디렉터리를 유지하지만, 이 동작은 [`tmp_path_retention_count`](../reference/reference.md#confval-tmp_path_retention_count)와 [`tmp_path_retention_policy`](../reference/reference.md#confval-tmp_path_retention_policy)로 설정할 수 있습니다.
- [`--basetemp`](../reference/reference.md#cmdoption-basetemp) 옵션을 사용하면(예: `pytest --basetemp=mydir`) 지정한 디렉터리를 기본 임시 디렉터리로 직접 사용합니다.

  ```text
  {basetemp}/{testname}/
  ```

  이 경우에는 보존 기능이 없으며 가장 최근 실행의 결과만 유지된다는 점에 유의하세요.

  경고

  [`--basetemp`](../reference/reference.md#cmdoption-basetemp)에 지정한 디렉터리는 테스트를 실행할 때마다 무조건 비워지므로, 반드시 이 용도로만 쓰는 디렉터리를 사용하세요.

`pytest-xdist`로 로컬 컴퓨터에서 테스트를 분산할 때는, 모든 임시 데이터가 테스트 실행별로 하나인 임시 디렉터리 아래에 놓이도록 하위 프로세스의 `basetemp` 디렉터리를 자동으로 설정합니다.
