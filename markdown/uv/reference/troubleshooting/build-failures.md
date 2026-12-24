<!-- 원문: https://docs.astral.sh/uv/reference/troubleshooting/build-failures/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->

# 빌드 실패 문제 해결

uv는 호환되는 wheel(패키지의 미리 빌드된 배포판)이 없을 때 패키지를 빌드해야 합니다. 패키지 빌드는 여러 가지 이유로
실패할 수 있으며, 일부는 uv 자체와 관련이 없을 수 있습니다.

## 빌드 실패 인식하기

지원되지 않는 새 버전의 Python에 이전 버전의 numpy를 설치하려고 하면 빌드 실패의 예를 만들 수 있습니다:

```console
$ uv pip install -p 3.13 'numpy<1.20'
Resolved 1 package in 62ms
  × Failed to build `numpy==1.19.5`
  ├─▶ The build backend returned an error
  ╰─▶ Call to `setuptools.build_meta:__legacy__.build_wheel()` failed (exit status: 1)

      [stderr]
      Traceback (most recent call last):
        File "<string>", line 8, in <module>
          from setuptools.build_meta import __legacy__ as backend
        File "/home/konsti/.cache/uv/builds-v0/.tmpi4bgKb/lib/python3.13/site-packages/setuptools/__init__.py", line 9, in <module>
          import distutils.core
      ModuleNotFoundError: No module named 'distutils'

      hint: `distutils` was removed from the standard library in Python 3.12. Consider adding a constraint (like `numpy >1.19.5`) to avoid building a version of `numpy` that depends
      on `distutils`.
```

오류 메시지 앞에 "The build backend returned an error"가 붙어 있는 것에 주목하세요.

빌드 실패에는 빌드에 사용된 빌드 백엔드의 `[stderr]`(그리고 있는 경우 `[stdout]`)가 포함됩니다. 오류 로그는 uv
자체에서 나온 것이 아닙니다.

`╰─▶` 뒤의 메시지는 일반적인 빌드 실패를 해결하는 데 도움이 되도록 uv가 제공하는 힌트입니다. 모든 빌드 실패에 힌트가
제공되지는 않습니다.

## 빌드 실패가 uv에만 해당하는지 확인하기

빌드 실패는 보통 시스템 및 빌드 백엔드와 관련이 있습니다. 빌드 실패가 uv에만 해당하는 경우는 드뭅니다. pip으로 재현해
보면 빌드 실패가 uv와 관련이 없음을 확인할 수 있습니다:

```console
$ uv venv -p 3.13 --seed
$ source .venv/bin/activate
$ pip install --use-pep517 --no-cache --force-reinstall 'numpy==1.19.5'
Collecting numpy==1.19.5
  Using cached numpy-1.19.5.zip (7.3 MB)
  Installing build dependencies ... done
  Getting requirements to build wheel ... done
ERROR: Exception:
Traceback (most recent call last):
  ...
  File "/Users/example/.cache/uv/archive-v0/3783IbOdglemN3ieOULx2/lib/python3.13/site-packages/pip/_vendor/pyproject_hooks/_impl.py", line 321, in _call_hook
    raise BackendUnavailable(data.get('traceback', ''))
pip._vendor.pyproject_hooks._impl.BackendUnavailable: Traceback (most recent call last):
  File "/Users/example/.cache/uv/archive-v0/3783IbOdglemN3ieOULx2/lib/python3.13/site-packages/pip/_vendor/pyproject_hooks/_in_process/_in_process.py", line 77, in _build_backend
    obj = import_module(mod_path)
  File "/Users/example/.local/share/uv/python/cpython-3.13.0-macos-aarch64-none/lib/python3.13/importlib/__init__.py", line 88, in import_module
    return _bootstrap._gcd_import(name[level:], package, level)
           ~~~~~~~~~~~~~~~~~~~~~~^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "<frozen importlib._bootstrap>", line 1387, in _gcd_import
  File "<frozen importlib._bootstrap>", line 1360, in _find_and_load
  File "<frozen importlib._bootstrap>", line 1310, in _find_and_load_unlocked
  File "<frozen importlib._bootstrap>", line 488, in _call_with_frames_removed
  File "<frozen importlib._bootstrap>", line 1387, in _gcd_import
  File "<frozen importlib._bootstrap>", line 1360, in _find_and_load
  File "<frozen importlib._bootstrap>", line 1331, in _find_and_load_unlocked
  File "<frozen importlib._bootstrap>", line 935, in _load_unlocked
  File "<frozen importlib._bootstrap_external>", line 1022, in exec_module
  File "<frozen importlib._bootstrap>", line 488, in _call_with_frames_removed
  File "/private/var/folders/6p/k5sd5z7j31b31pq4lhn0l8d80000gn/T/pip-build-env-vdpjme7d/overlay/lib/python3.13/site-packages/setuptools/__init__.py", line 9, in <module>
    import distutils.core
ModuleNotFoundError: No module named 'distutils'
```

!!! important

    동일한 빌드 격리 동작을 보장하려면 `pip install` 호출에 `--use-pep517` 플래그를 포함해야 합니다. uv는 항상
    [기본적으로 빌드 격리](../../pip/compatibility.md#pep-517-build-isolation)를 사용합니다.

    실패를 재현할 때는 `--force-reinstall`과 `--no-cache` 옵션도 포함하는 것을 권장합니다.

이 빌드 실패는 pip에서도 발생하므로 uv의 버그일 가능성은 낮습니다.

다른 설치 프로그램에서도 빌드 실패를 재현할 수 있다면, 업스트림(이 예에서는 `numpy`나 `setuptools`)을 조사하거나,
애초에 패키지를 빌드하지 않을 방법을 찾거나, 빌드가 성공하도록 시스템을 필요한 만큼 조정해야 합니다.

## uv는 왜 패키지를 빌드하나요?

크로스 플랫폼 lockfile을 생성할 때 uv는 다른 플랫폼에만 설치되는 패키지를 포함하여 모든 패키지의 의존성을 파악해야
합니다. uv는 해결 중에 패키지를 빌드하지 않으려고 합니다. 해당 버전의 wheel이 있으면 그것을 사용하고, 그다음 소스
배포판에서 정적 메타데이터(주로 정적 `project.version`, `project.dependencies`,
`project.optional-dependencies`가 있는 pyproject.toml 또는 METADATA v2.2 이상)를 찾으려고 합니다. 두 방법이 모두
실패하면 uv는 패키지를 빌드합니다.

설치할 때 uv에는 각 패키지에 대해 현재 플랫폼용 wheel이 필요합니다. 인덱스에 일치하는 wheel이 없으면 uv는 소스
배포판을 빌드하려고 합니다.

PyPI 프로젝트에 어떤 wheel이 있는지는 “Download Files”에서 확인할 수 있습니다(예:
[NumPy 2.1.1](https://pypi.org/project/numpy/2.1.1/#files)). 파일 이름이 `...-py3-none-any.whl`인 wheel은
어디서나 작동하고, 다른 wheel은 파일 이름에 운영 체제와 플랫폼이 들어 있습니다. 링크된 `numpy` 예에서는 macOS,
Linux, Windows에서 Python 3.10부터 3.13까지의 미리 빌드된 배포판이 있음을 볼 수 있습니다.

## 일반적인 빌드 실패

다음 예는 일반적인 빌드 실패와 그 해결 방법을 보여줍니다.

### 명령을 찾을 수 없음

빌드 오류에서 누락된 명령(예: `gcc`)을 언급한다면:

<!-- docker run --platform linux/x86_64 -it ghcr.io/astral-sh/uv:python3.10-trixie-slim /bin/bash -c "uv pip install --system pysha3==1.0.2" -->

```hl_lines="17"
× Failed to build `pysha3==1.0.2`
├─▶ The build backend returned an error
╰─▶ Call to `setuptools.build_meta:__legacy__.build_wheel` failed (exit status: 1)

    [stdout]
    running bdist_wheel
    running build
    running build_py
    creating build/lib.linux-x86_64-cpython-310
    copying sha3.py -> build/lib.linux-x86_64-cpython-310
    running build_ext
    building '_pysha3' extension
    creating build/temp.linux-x86_64-cpython-310/Modules/_sha3
    gcc -Wno-unused-result -Wsign-compare -DNDEBUG -g -fwrapv -O3 -Wall -fPIC -DPY_WITH_KECCAK=1 -I/root/.cache/uv/builds-v0/.tmp8V4iEk/include -I/usr/local/include/python3.10 -c
    Modules/_sha3/sha3module.c -o build/temp.linux-x86_64-cpython-310/Modules/_sha3/sha3module.o

    [stderr]
    error: command 'gcc' failed: No such file or directory
```

시스템 패키지 관리자로 그 명령을 설치해야 합니다. 예를 들어 위의 오류를 해결하려면 다음과 같이 합니다:

```console
$ apt install gcc
```

!!! tip

    uv가 관리하는 Python 버전을 사용할 때는 `gcc` 대신 `clang`을 설치해야 하는 경우가 많습니다.

    많은 Linux 배포판은 일반적인 빌드 의존성을 모두 포함하는 패키지를 제공합니다. 이 패키지를 설치하면 대부분의 빌드 요구
    사항을 해결할 수 있습니다. 예를 들어 Debian이나 Ubuntu에서는 다음과 같이 합니다:

    ```console
    $ apt install build-essential
    ```

### 헤더나 라이브러리가 누락됨

빌드 오류에서 누락된 헤더나 라이브러리(예: `.h` 파일)를 언급한다면 시스템 패키지 관리자로 설치해야 합니다.

예를 들어 `pygraphviz`를 설치하려면 Graphviz가 설치되어 있어야 합니다:

<!-- docker run --platform linux/x86_64 -it ghcr.io/astral-sh/uv:python3.12-trixie /bin/bash -c "uv pip install --system 'pygraphviz'" -->

```hl_lines="18-19"
× Failed to build `pygraphviz==1.14`
├─▶ The build backend returned an error
╰─▶ Call to `setuptools.build_meta.build_wheel` failed (exit status: 1)

  [stdout]
  running bdist_wheel
  running build
  running build_py
  ...
  gcc -fno-strict-overflow -Wsign-compare -DNDEBUG -g -O3 -Wall -fPIC -DSWIG_PYTHON_STRICT_BYTE_CHAR -I/root/.cache/uv/builds-v0/.tmpgLYPe0/include -I/usr/local/include/python3.12 -c pygraphviz/graphviz_wrap.c -o
  build/temp.linux-x86_64-cpython-312/pygraphviz/graphviz_wrap.o

  [stderr]
  ...
  pygraphviz/graphviz_wrap.c:9: warning: "SWIG_PYTHON_STRICT_BYTE_CHAR" redefined
      9 | #define SWIG_PYTHON_STRICT_BYTE_CHAR
        |
  <command-line>: note: this is the location of the previous definition
  pygraphviz/graphviz_wrap.c:3023:10: fatal error: graphviz/cgraph.h: No such file or directory
    3023 | #include "graphviz/cgraph.h"
        |          ^~~~~~~~~~~~~~~~~~~
  compilation terminated.
  error: command '/usr/bin/gcc' failed with exit code 1

  hint: This error likely indicates that you need to install a library that provides `graphviz/cgraph.h` for `pygraphviz@1.14`
```

Debian에서 이 오류를 해결하려면 `libgraphviz-dev` 패키지를 설치합니다:

```console
$ apt install libgraphviz-dev
```

`graphviz` 패키지를 설치하는 것만으로는 충분하지 않으며 개발 헤더를 설치해야 합니다.

!!! tip

    `Python.h`가 누락된 오류를 해결하려면
    [`python3-dev` 패키지](https://packages.debian.org/trixie/python3-dev)를 설치하세요.

### 모듈이 누락되었거나 임포트할 수 없음

빌드 오류에서 실패한 임포트를 언급한다면
[빌드 격리 비활성화](../../concepts/projects/config.md#build-isolation)를 고려하세요.

예를 들어 일부 패키지는 `pip`을 빌드 의존성으로 선언하지 않은 채 사용할 수 있다고 가정합니다:

<!-- docker run --platform linux/x86_64 -it ghcr.io/astral-sh/uv:python3.12-trixie-slim /bin/bash -c "uv pip install --system chumpy" -->

```hl_lines="7"
  × Failed to build `chumpy==0.70`
  ├─▶ The build backend returned an error
  ╰─▶ Call to `setuptools.build_meta:__legacy__.build_wheel` failed (exit status: 1)

    [stderr]
    Traceback (most recent call last):
      File "<string>", line 9, in <module>
    ModuleNotFoundError: No module named 'pip'

    During handling of the above exception, another exception occurred:

    Traceback (most recent call last):
      File "<string>", line 14, in <module>
      File "/root/.cache/uv/builds-v0/.tmpvvHaxI/lib/python3.12/site-packages/setuptools/build_meta.py", line 334, in get_requires_for_build_wheel
        return self._get_build_requires(config_settings, requirements=[])
                ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
      File "/root/.cache/uv/builds-v0/.tmpvvHaxI/lib/python3.12/site-packages/setuptools/build_meta.py", line 304, in _get_build_requires
        self.run_setup()
      File "/root/.cache/uv/builds-v0/.tmpvvHaxI/lib/python3.12/site-packages/setuptools/build_meta.py", line 522, in run_setup
        super().run_setup(setup_script=setup_script)
      File "/root/.cache/uv/builds-v0/.tmpvvHaxI/lib/python3.12/site-packages/setuptools/build_meta.py", line 320, in run_setup
        exec(code, locals())
      File "<string>", line 11, in <module>
    ModuleNotFoundError: No module named 'pip'
```

이 오류를 해결하려면 빌드 의존성을 미리 설치한 다음 그 패키지의 빌드 격리를 비활성화하세요:

```console
$ uv pip install pip setuptools
$ uv pip install chumpy --no-build-isolation-package chumpy
```

누락된 패키지(예: `pip`)와 _함께_ 그 패키지의 다른 모든 빌드 의존성(예: `setuptools`)도 설치해야 합니다.

### 이전 버전의 패키지가 빌드됨

해결 중에 패키지 빌드가 실패했고 빌드에 실패한 버전이 사용하려는 버전보다 오래되었다면, 하한(예: `numpy>=1.17`)이 있는
[제약 조건](https://docs.astral.sh/uv/reference/settings/#constraint-dependencies)을 추가해 보세요. 알고리즘의 한계로 인해 uv 리졸버가 지나치게
오래된 패키지를 사용하여 맞는 버전을 찾으려고 하는 경우가 있는데, 하한을 사용하면 이를 방지할 수 있습니다.

예를 들어 Python 3.10에서 다음 의존성을 해결할 때 uv는 `apache-beam`의 이전 버전을 빌드하려고 시도합니다.

```title="requirements.txt"
dill<0.3.9,>=0.2.2
apache-beam<=2.49.0
```

<!-- docker run --platform linux/x86_64 -it ghcr.io/astral-sh/uv:python3.10-trixie-slim /bin/bash -c "printf 'dill<0.3.9,>=0.2.2\napache-beam<=2.49.0' | uv pip compile -" -->

```hl_lines="1"
× Failed to build `apache-beam==2.0.0`
├─▶ The build backend returned an error
╰─▶ Call to `setuptools.build_meta:__legacy__.build_wheel` failed (exit status: 1)

    [stderr]
    ...
```

하한 제약 조건(예: `apache-beam<=2.49.0,>2.30.0`)을 추가하면 uv가 `apache-beam`의 이전 버전을 사용하지 않으므로 이
빌드 실패가 해결됩니다.

`constraints.txt` 파일이나 [`constraint-dependencies`](https://docs.astral.sh/uv/reference/settings/#constraint-dependencies) 설정을 사용하여
간접 의존성에 대한 제약 조건도 정의할 수 있습니다.

### 이전 버전의 빌드 의존성이 사용됨

`uv`가 호환되지 않거나 오래된 버전의 빌드 시점 의존성을 선택하여 패키지 빌드에 실패한다면, 빌드 의존성에만 제약 조건을
강제할 수 있습니다. [`build-constraint-dependencies`](https://docs.astral.sh/uv/reference/settings/#build-constraint-dependencies) 설정(또는
이와 유사한 `build-constraints.txt` 파일)을 사용하면 `uv`가 주어진 빌드 요구 사항의 적절한 버전을 선택하도록 할 수
있습니다.

예를 들어 [#5551](https://github.com/astral-sh/uv/issues/5551#issuecomment-2256055975)에 설명된 문제는
`setuptools` 버전 `72.0.0`을 제외하는 빌드 제약 조건을 지정하여 해결할 수 있습니다:

```toml title="pyproject.toml"
[tool.uv]
# Prevent setuptools version 72.0.0 from being used as a build dependency.
build-constraint-dependencies = ["setuptools!=72.0.0"]
```

따라서 이 빌드 제약 조건은 빌드 과정에서 `setuptools`가 필요한 모든 패키지가 문제가 있는 버전을 사용하지 않도록 하여,
호환되지 않는 빌드 의존성으로 인한 빌드 실패를 방지합니다.

### 사용하지 않는 플랫폼에만 필요한 패키지

지원할 필요가 없는 플랫폼의 패키지를 빌드하다가 고정에 실패한다면, 지원하는 플랫폼으로
[해결을 제한](../../concepts/projects/config.md#limited-resolution-environments)하는 것을 고려하세요.

### 패키지가 모든 Python 버전을 지원하지 않음

폭넓은 범위의 Python 버전을 지원한다면, 마커를 사용하여 이전 Python 버전에는 이전 버전을, 새 Python 버전에는 새 버전을
사용하는 것을 고려하세요. 예를 들어 `numpy`는 한 번에 네 개의 Python 마이너 버전만 지원하므로, Python 3.8부터 3.13까지
같은 더 넓은 범위의 Python 버전을 지원하려면 `numpy` 요구 사항을 나누어야 합니다:

```
numpy>=1.23; python_version >= "3.10"
numpy<1.23; python_version < "3.10"
```

### 특정 플랫폼에서만 사용할 수 있는 패키지

다른 플랫폼에서만 사용할 수 있는 패키지를 빌드하다가 고정에 실패한다면,
[의존성 메타데이터를 수동으로 제공](https://docs.astral.sh/uv/reference/settings/#dependency-metadata)하여 빌드를 건너뛸 수 있습니다. uv는 이 정보를
검증할 수 없으므로 이 재정의를 사용할 때는 올바른 메타데이터를 지정하는 것이 중요합니다.
