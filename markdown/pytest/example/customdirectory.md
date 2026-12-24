<!-- 원문: https://docs.pytest.org/en/stable/example/customdirectory.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 사용자 지정 디렉터리 수집기 사용하기

기본적으로 pytest는 `__init__.py` 파일이 있는 디렉터리는 [`pytest.Package`](../reference/reference.md#pytest.Package "pytest.Package")로, 그 밖의 디렉터리는 [`pytest.Dir`](../reference/reference.md#pytest.Dir "pytest.Dir")로 수집합니다. 디렉터리를 수집하는 방식을 사용자 지정하고 싶다면 [`pytest.Directory`](../reference/reference.md#pytest.Directory "pytest.Directory") 수집기를 직접 작성하고 [`pytest_collect_directory`](../reference/reference.md#std-hook-pytest_collect_directory)로 연결할 수 있습니다.

## 디렉터리 매니페스트 파일의 기본 예제

디렉터리별로 수집 방식을 사용자 지정하고 싶다고 해 보겠습니다. 다음은 디렉터리에 `manifest.json` 파일을 두어 그 디렉터리의 수집 방식을 정의할 수 있게 하는 `conftest.py` 플러그인의 예입니다. 이 예제에서는 간단한 파일 목록만 지원하지만, 제외 항목이나 glob 같은 다른 키를 추가하는 것도 생각해 볼 수 있습니다.

```python
# content of conftest.py
from __future__ import annotations

import json

import pytest

class ManifestDirectory(pytest.Directory):
    def collect(self):
        # The standard pytest behavior is to loop over all `test_*.py` files and
        # call `pytest_collect_file` on each file. This collector instead reads
        # the `manifest.json` file and only calls `pytest_collect_file` for the
        # files defined there.
        manifest_path = self.path / "manifest.json"
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        ihook = self.ihook
        for file in manifest["files"]:
            yield from ihook.pytest_collect_file(
                file_path=self.path / file, parent=self
            )

@pytest.hookimpl
def pytest_collect_directory(path, parent):
    # Use our custom collector for directories containing a `manifest.json` file.
    if path.joinpath("manifest.json").is_file():
        return ManifestDirectory.from_parent(parent=parent, path=path)
    # Otherwise fallback to the standard behavior.
    return None
```

`manifest.json` 파일과 테스트 파일 몇 개를 만듭니다.

```python
{
    "files": [
        "test_first.py",
        "test_second.py"
    ]
}
```

```python
# content of test_first.py
from __future__ import annotations

def test_1():
    pass
```

```python
# content of test_second.py
from __future__ import annotations

def test_2():
    pass
```

```python
# content of test_third.py
from __future__ import annotations

def test_3():
    pass
```

이제 테스트 명세를 실행할 수 있습니다.

```pytest
customdirectory $ pytest
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project/customdirectory
configfile: pytest.ini
collected 2 items

tests/test_first.py .                                                [ 50%]
tests/test_second.py .                                               [100%]

============================ 2 passed in 0.12s =============================
```

`test_three.py`는 매니페스트에 나열되어 있지 않으므로 실행되지 않은 점에 주목하세요.

사용자 지정 수집기가 수집 트리에 나타나는지 확인할 수 있습니다.

```pytest
customdirectory $ pytest --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project/customdirectory
configfile: pytest.ini
collected 2 items

<Dir customdirectory>
  <ManifestDirectory tests>
    <Module test_first.py>
      <Function test_1>
    <Module test_second.py>
      <Function test_2>

======================== 2 tests collected in 0.12s ========================
```
