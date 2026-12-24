<!-- 원문: https://docs.pytest.org/en/stable/example/nonpython.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# Python이 아닌 테스트 다루기

## Yaml 파일에 테스트를 지정하는 기본 예제

다음은 `conftest.py`의 예입니다(Ali Afshar의 특수 목적 플러그인 [pytest-yamlwsgi](https://pypi.org/project/pytest-yamlwsgi/)에서 발췌). 이 `conftest.py`는 `test*.yaml` 파일을 수집하고 yaml 형식의 내용을 사용자 지정 테스트로 실행합니다.

```python
# content of conftest.py
from __future__ import annotations

import pytest

def pytest_collect_file(parent, file_path):
    if file_path.suffix == ".yaml" and file_path.name.startswith("test"):
        return YamlFile.from_parent(parent, path=file_path)

class YamlFile(pytest.File):
    def collect(self):
        # We need a yaml parser, e.g. PyYAML.
        import yaml

        raw = yaml.safe_load(self.path.open(encoding="utf-8"))
        for name, spec in sorted(raw.items()):
            yield YamlItem.from_parent(self, name=name, spec=spec)

class YamlItem(pytest.Item):
    def __init__(self, *, spec, **kwargs):
        super().__init__(**kwargs)
        self.spec = spec

    def runtest(self):
        for name, value in sorted(self.spec.items()):
            # Some custom test execution (dumb example follows).
            if name != value:
                raise YamlException(self, name, value)

    def repr_failure(self, excinfo):
        """Called when self.runtest() raises an exception."""
        if isinstance(excinfo.value, YamlException):
            return "\n".join(
                [
                    "usecase execution failed",
                    "   spec failed: {1!r}: {2!r}".format(*excinfo.value.args),
                    "   no further details known at this point.",
                ]
            )
        return super().repr_failure(excinfo)

    def reportinfo(self):
        return self.path, 0, f"usecase: {self.name}"

class YamlException(Exception):
    """Custom exception for error reporting."""
```

간단한 예제 파일을 만듭니다.

```python
# test_simple.yaml
ok:
    sub1: sub1

hello:
    world: world
    some: other
```

[PyYAML](https://pypi.org/project/PyYAML)이나 호환되는 YAML 파서를 설치했다면 이제 테스트 명세를 실행할 수 있습니다.

```pytest
nonpython $ pytest test_simple.yaml
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project/nonpython
collected 2 items

test_simple.yaml F.                                                  [100%]

================================= FAILURES =================================
______________________________ usecase: hello ______________________________
usecase execution failed
   spec failed: 'some': 'other'
   no further details known at this point.
========================= short test summary info ==========================
FAILED test_simple.yaml::hello - usecase execution failed
======================= 1 failed, 1 passed in 0.12s ========================
```

통과한 `sub1: sub1` 검사에 대한 점 하나와 실패 하나가 표시됩니다. 물론 위의 `conftest.py`에서는 yaml 값을 더 흥미롭게 해석하도록 구현하고 싶을 것입니다. 이런 방법으로 자신만의 도메인 특화 테스트 언어를 쉽게 작성할 수 있습니다.

참고

`repr_failure(excinfo)`는 테스트 실패를 나타낼 때 호출됩니다. 사용자 지정 수집 노드를 만들면 원하는 오류 표현 문자열을 반환할 수 있습니다. 이 문자열은 (빨간색) 문자열로 보고됩니다.

`reportinfo()`는 테스트 위치를 나타내는 데 사용하며 `verbose` 모드에서 보고할 때도 참조됩니다. `(path, lineno, description)` 튜플을 반환해야 하며, 각 항목은 다음과 같습니다.

- `path`는 보고서에 표시되는 경로입니다(대개 `self.path` 또는 `self.fspath`).
- `lineno`는 줄 번호이며, 해당하는 특정 줄이 없으면 `0`입니다.
- `description`은 수집된 항목에 표시되는 짧은 레이블입니다.

```pytest
nonpython $ pytest -v
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y -- $PYTHON_PREFIX/bin/python
cachedir: .pytest_cache
rootdir: /home/sweet/project/nonpython
collecting ... collected 2 items

test_simple.yaml::hello FAILED                                       [ 50%]
test_simple.yaml::ok PASSED                                          [100%]

================================= FAILURES =================================
______________________________ usecase: hello ______________________________
usecase execution failed
   spec failed: 'some': 'other'
   no further details known at this point.
========================= short test summary info ==========================
FAILED test_simple.yaml::hello - usecase execution failed
======================= 1 failed, 1 passed in 0.12s ========================
```

사용자 지정 테스트 수집과 실행을 개발하는 동안 수집 트리를 살펴보는 것도 도움이 됩니다.

```pytest
nonpython $ pytest --collect-only
=========================== test session starts ============================
platform linux -- Python 3.x.y, pytest-9.x.y, pluggy-1.x.y
rootdir: /home/sweet/project/nonpython
collected 2 items

<Package nonpython>
  <YamlFile test_simple.yaml>
    <YamlItem hello>
    <YamlItem ok>

======================== 2 tests collected in 0.12s ========================
```
