<!-- 원문: https://docs.astral.sh/uv/guides/scripts/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# 스크립트 실행하기

Python 스크립트는 `python <script>.py`처럼 독립적으로 실행하기 위한 파일입니다. uv로 스크립트를 실행하면
환경을 수동으로 관리하지 않아도 스크립트의 의존성이 관리됩니다.

!!! note

    Python 환경에 익숙하지 않다면 다음을 알아 두세요. 모든 Python 설치에는 패키지를 설치할 수 있는 환경이
    있습니다. 일반적으로 각 스크립트에 필요한 패키지를 격리하기 위해
    [_가상_ 환경](https://docs.python.org/3/library/venv.html)을 만드는 것이 좋습니다. uv는 가상 환경을
    자동으로 관리하며, 의존성을 [선언적](#declaring-script-dependencies)으로 다루는 방식을 선호합니다.

## 의존성이 없는 스크립트 실행하기

스크립트에 의존성이 없다면 `uv run`으로 실행할 수 있습니다:

```python title="example.py"
print("Hello world")
```

```console
$ uv run example.py
Hello world
```

<!-- TODO(zanieb): Once we have a `python` shim, note you can execute it with `python` here -->

마찬가지로 스크립트가 표준 라이브러리의 모듈에 의존한다면 더 할 일이 없습니다:

```python title="example.py"
import os

print(os.path.expanduser("~"))
```

```console
$ uv run example.py
/Users/astral
```

스크립트에 인자를 전달할 수 있습니다:

```python title="example.py"
import sys

print(" ".join(sys.argv[1:]))
```

```console
$ uv run example.py test
test

$ uv run example.py hello world!
hello world!
```

또한 스크립트를 stdin에서 직접 읽을 수도 있습니다:

```console
$ echo 'print("hello world!")' | uv run -
```

또는 셸이 [here-document](https://en.wikipedia.org/wiki/Here_document)를 지원한다면 다음과 같이 할 수
있습니다:

```bash
uv run - <<EOF
print("hello world!")
EOF
```

_프로젝트_, 즉 `pyproject.toml`이 있는 디렉터리에서 `uv run`을 사용하면 스크립트를 실행하기 전에 현재
프로젝트를 설치합니다. 스크립트가 프로젝트에 의존하지 않는다면 `--no-project` 플래그로 이를 건너뛰세요:

```console
$ # Note: the `--no-project` flag must be provided _before_ the script name.
$ uv run --no-project example.py
```

프로젝트에서 작업하는 방법은 [프로젝트 가이드](projects.md)를 참조하세요.

## 의존성이 있는 스크립트 실행하기

스크립트에 다른 패키지가 필요하면 스크립트가 실행되는 환경에 그 패키지가 설치되어 있어야 합니다. uv는 의존성을
수동으로 관리하는 오래 유지되는 가상 환경을 사용하는 대신, 이러한 환경을 필요할 때 만드는 방식을 선호합니다.
이를 위해서는 스크립트에 필요한 의존성을 명시적으로 선언해야 합니다. 일반적으로는
[프로젝트](projects.md)나 [인라인 메타데이터](#declaring-script-dependencies)로 의존성을 선언하는 것이
좋지만, uv는 호출할 때마다 의존성을 요청하는 방식도 지원합니다.

예를 들어 다음 스크립트에는 `rich`가 필요합니다.

```python title="example.py"
import time
from rich.progress import track

for i in track(range(20), description="For example:"):
    time.sleep(0.05)
```

의존성을 지정하지 않고 실행하면 이 스크립트는 실패합니다:

```console
$ uv run --no-project example.py
Traceback (most recent call last):
  File "/Users/astral/example.py", line 2, in <module>
    from rich.progress import track
ModuleNotFoundError: No module named 'rich'
```

`--with` 옵션으로 의존성을 요청합니다:

```console
$ uv run --with rich example.py
For example: ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:01
```

특정 버전이 필요하다면 요청하는 의존성에 제약 조건을 추가할 수 있습니다:

```console
$ uv run --with 'rich>12,<13' example.py
```

`--with` 옵션을 반복하여 여러 의존성을 요청할 수 있습니다.

_프로젝트_ 안에서 `uv run`을 사용하면 이 의존성은 프로젝트의 의존성에 _추가로_ 포함됩니다. 이 동작을
원하지 않으면 `--no-project` 플래그를 사용하세요.

## Python 스크립트 만들기

최근 Python에는
[인라인 스크립트 메타데이터](https://packaging.python.org/en/latest/specifications/inline-script-metadata/#inline-script-metadata)의
표준 형식이 추가되었습니다. 이 형식으로 Python 버전을 선택하고 의존성을 정의할 수 있습니다. 인라인
메타데이터가 있는 스크립트를 초기화하려면 `uv init --script`를 사용하세요:

```console
$ uv init --script example.py --python 3.12
```

## 스크립트 의존성 선언하기

인라인 메타데이터 형식을 사용하면 스크립트의 의존성을 스크립트 자체에 선언할 수 있습니다.

uv는 인라인 스크립트 메타데이터의 추가와 업데이트를 지원합니다. `uv add --script`를 사용하여 스크립트의
의존성을 선언하세요:

```console
$ uv add --script example.py 'requests<3' 'rich'
```

이렇게 하면 TOML로 의존성을 선언하는 `script` 섹션이 스크립트 맨 위에 추가됩니다:

```python title="example.py"
# /// script
# dependencies = [
#   "requests<3",
#   "rich",
# ]
# ///

import requests
from rich.pretty import pprint

resp = requests.get("https://peps.python.org/api/peps.json")
data = resp.json()
pprint([(k, v["title"]) for k, v in data.items()][:10])
```

uv는 스크립트를 실행하는 데 필요한 의존성을 갖춘 환경을 자동으로 만듭니다. 예:

```console
$ uv run example.py
[
│   ('1', 'PEP Purpose and Guidelines'),
│   ('2', 'Procedure for Adding New Modules'),
│   ('3', 'Guidelines for Handling Bug Reports'),
│   ('4', 'Deprecation of Standard Modules'),
│   ('5', 'Guidelines for Language Evolution'),
│   ('6', 'Bug Fix Releases'),
│   ('7', 'Style Guide for C Code'),
│   ('8', 'Style Guide for Python Code'),
│   ('9', 'Sample Plaintext PEP Template'),
│   ('10', 'Voting Guidelines')
]
```

!!! important

    인라인 스크립트 메타데이터를 사용할 때는 `uv run`을
    [_프로젝트_ 안에서 사용](../concepts/projects/run.md)하더라도 프로젝트의 의존성은 무시됩니다.
    `--no-project` 플래그는 필요하지 않습니다.

uv는 Python 버전 요구 사항도 따릅니다:

```python title="example.py"
# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///

# Use some syntax added in Python 3.12
type Point = tuple[float, float]
print(Point)
```

!!! note

    `dependencies` 필드는 비어 있더라도 반드시 제공해야 합니다.

`uv run`은 필요한 Python 버전을 검색하여 사용합니다. 설치되어 있지 않으면 해당 Python 버전을 다운로드합니다.
자세한 내용은 [Python 버전](../concepts/python-versions.md) 문서를 참조하세요.

## shebang으로 실행 파일 만들기

shebang을 추가하면 `uv run`을 쓰지 않고도 스크립트를 실행할 수 있습니다. 이렇게 하면 `PATH`나 현재 폴더에
있는 스크립트를 쉽게 실행할 수 있습니다.

예를 들어 다음 내용으로 `greet`라는 파일을 만듭니다:

```python title="greet"
#!/usr/bin/env -S uv run --script

print("Hello, world!")
```

`chmod +x greet` 등으로 스크립트를 실행 가능하게 만든 다음 실행합니다:

```console
$ ./greet
Hello, world!
```

이 방식에서도 의존성을 선언할 수 있습니다. 예:

```python title="example"
#!/usr/bin/env -S uv run --script
#
# /// script
# requires-python = ">=3.12"
# dependencies = ["httpx"]
# ///

import httpx

print(httpx.get("https://example.com"))
```

## 대체 패키지 인덱스 사용하기

의존성을 해결할 때 대체 [패키지 인덱스](../concepts/indexes.md)를 사용하려면 `--index` 옵션으로 인덱스를
지정할 수 있습니다:

```console
$ uv add --index "https://example.com/simple" --script example.py 'requests<3' 'rich'
```

이렇게 하면 패키지 데이터가 인라인 메타데이터에 포함됩니다:

```python
# [[tool.uv.index]]
# url = "https://example.com/simple"
```

패키지 인덱스에 접근할 때 인증이 필요하다면 [패키지 인덱스](../concepts/indexes.md) 문서를 참조하세요.

## 의존성 고정하기

uv는 `uv.lock` 파일 형식을 사용하여 PEP 723 스크립트의 의존성을 고정할 수 있습니다. 프로젝트와 달리 스크립트는
`uv lock`으로 명시적으로 고정해야 합니다:

```console
$ uv lock --script example.py
```

`uv lock --script`를 실행하면 스크립트 옆에 `.lock` 파일(예: `example.py.lock`)이 만들어집니다.

고정한 뒤에는 `uv run --script`, `uv add --script`, `uv export --script`, `uv tree --script` 같은 후속
작업이 고정된 의존성을 재사용하며, 필요하면 lockfile을 업데이트합니다.

그러한 lockfile이 없어도 `uv export --script` 같은 명령은 예상대로 작동하지만 lockfile을 만들지는 않습니다.

## 재현성 높이기

의존성 고정 외에도, uv는 인라인 스크립트 메타데이터의 `tool.uv` 섹션에서 `exclude-newer` 필드를 지원합니다.
이 필드는 uv가 특정 날짜 이전에 릴리스된 배포판만 고려하도록 제한합니다. 나중에 스크립트를 실행할 때 재현성을
높이는 데 유용합니다.

날짜는 [RFC 3339](https://www.rfc-editor.org/rfc/rfc3339.html) 타임스탬프(예:
`2006-12-02T02:07:43Z`)로 지정해야 합니다.

```python title="example.py"
# /// script
# dependencies = [
#   "requests",
# ]
# [tool.uv]
# exclude-newer = "2023-10-16T00:00:00Z"
# ///

import requests

print(requests.__version__)
```

## 다른 Python 버전 사용하기

uv에서는 스크립트를 호출할 때마다 임의의 Python 버전을 요청할 수 있습니다. 예:

```python title="example.py"
import sys

print(".".join(map(str, sys.version_info[:3])))
```

```console
$ # Use the default Python version, may differ on your machine
$ uv run example.py
3.12.6
```

```console
$ # Use a specific Python version
$ uv run --python 3.10 example.py
3.10.15
```

Python 버전을 요청하는 방법은
[Python 버전 요청](../concepts/python-versions.md#requesting-a-version) 문서를 참조하세요.

## GUI 스크립트 사용하기

Windows에서 `uv`는 확장자가 `.pyw`인 스크립트를 `pythonw`로 실행합니다:

```python title="example.pyw"
from tkinter import Tk, ttk

root = Tk()
root.title("uv")
frm = ttk.Frame(root, padding=10)
frm.grid()
ttk.Label(frm, text="Hello World").grid(column=0, row=0)
root.mainloop()
```

```console
PS> uv run example.pyw
```

![실행 결과](../../../uv/assets/uv_gui_script_hello_world.png){: style="height:50px;width:150px"}

마찬가지로 의존성과 함께 사용할 수도 있습니다:

```python title="example_pyqt.pyw"
import sys
from PyQt5.QtWidgets import QApplication, QWidget, QLabel, QGridLayout

app = QApplication(sys.argv)
widget = QWidget()
grid = QGridLayout()

text_label = QLabel()
text_label.setText("Hello World!")
grid.addWidget(text_label)

widget.setLayout(grid)
widget.setGeometry(100, 100, 200, 50)
widget.setWindowTitle("uv")
widget.show()
sys.exit(app.exec_())
```

```console
PS> uv run --with PyQt5 example_pyqt.pyw
```

![실행 결과](../../../uv/assets/uv_gui_script_hello_world_pyqt.png){: style="height:50px;width:150px"}

## 다음 단계

`uv run`에 대해 더 알아보려면 [명령 레퍼런스](https://docs.astral.sh/uv/reference/cli/#uv-run)를 참조하세요.

또는 계속 읽어 uv로 [도구를 실행하고 설치](tools.md)하는 방법을 알아보세요.
