<!-- 원문: https://docs.astral.sh/uv/guides/integration/pytorch/ | uv 0.14.0 | 라이선스: MIT 또는 Apache-2.0 | 번역 상태: 완료 -->


# PyTorch와 함께 uv 사용하기

[PyTorch](https://pytorch.org/) 생태계는 딥러닝 연구와 개발에 널리 쓰입니다. uv를 사용하여 여러 Python 버전과 환경에서
PyTorch 프로젝트와 PyTorch 의존성을 관리할 수 있으며, 가속기의 선택(예: CPU 전용 또는 CUDA)도 제어할 수 있습니다.

!!! note

    이 가이드에서 설명하는 일부 기능에는 uv 0.5.3 이상이 필요합니다. PyTorch를 구성하기 전에 업그레이드하는 것을
    권장합니다.

## PyTorch 설치하기

패키징 관점에서 PyTorch에는 몇 가지 흔하지 않은 특징이 있습니다:

- 많은 PyTorch wheel이 Python Package Index(PyPI)가 아니라 전용 인덱스에 호스팅됩니다. 따라서 PyTorch를
  설치하려면 PyTorch 인덱스를 사용하도록 프로젝트를 구성해야 하는 경우가 많습니다.
- PyTorch는 가속기(예: CPU 전용, CUDA)마다 별도의 빌드를 만듭니다. 게시하거나 설치할 때 이러한 가속기를 지정하는
  표준화된 방법이 없으므로, PyTorch는 이를 로컬 버전 지정자에 인코딩합니다. 따라서 PyTorch 버전은
  `2.11.0+cpu`, `2.11.0+cu130` 등과 같은 형태인 경우가 많습니다.
- 가속기별 빌드는 서로 다른 인덱스에 게시됩니다. 예를 들어 `+cpu` 빌드는
  https://download.pytorch.org/whl/cpu 에, `+cu130` 빌드는 https://download.pytorch.org/whl/cu130 에
  게시됩니다.

따라서 필요한 패키징 구성은 지원해야 하는 플랫폼과 활성화하려는 가속기에 따라 달라집니다.

먼저 다음 (기본) 구성을 살펴보겠습니다. 이 구성은 `uv init --python 3.14`를 실행한 다음
`uv add torch torchvision`을 실행하면 생성됩니다.

이 경우 PyTorch는 PyPI에서 설치됩니다. PyPI는 Windows와 macOS용으로는 CPU 전용 wheel을, Linux용으로는 GPU 가속
wheel(PyTorch 2.11.0 기준 CUDA 13.0 대상)을 호스팅합니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14"
dependencies = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
]
```

이는 Windows와 macOS에서는 CPU 빌드를, Linux에서는 CUDA 지원 빌드를 사용하려는 프로젝트에 유효한 구성입니다. 하지만
다른 플랫폼이나 가속기를 지원해야 한다면 그에 맞게 프로젝트를 구성해야 합니다.

## PyTorch 인덱스 사용하기

모든 플랫폼에서 특정 PyTorch 변형을 사용하고 싶은 경우가 있습니다. 예를 들어 Linux에서도 CPU 전용 빌드를 사용하고
싶을 수 있습니다.

이런 경우 첫 단계는 `pyproject.toml`에 해당 PyTorch 인덱스를 추가하는 것입니다:

=== "CPU-only"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-cpu"
    url = "https://download.pytorch.org/whl/cpu"
    explicit = true
    ```

=== "CUDA 11.8"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-cu118"
    url = "https://download.pytorch.org/whl/cu118"
    explicit = true
    ```

=== "CUDA 12.6"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-cu126"
    url = "https://download.pytorch.org/whl/cu126"
    explicit = true
    ```

=== "CUDA 12.8"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-cu128"
    url = "https://download.pytorch.org/whl/cu128"
    explicit = true
    ```

=== "CUDA 13.0"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-cu130"
    url = "https://download.pytorch.org/whl/cu130"
    explicit = true
    ```

=== "ROCm 7.2"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-rocm"
    url = "https://download.pytorch.org/whl/rocm7.2"
    explicit = true
    ```

=== "Intel GPUs"

    ```toml
    [[tool.uv.index]]
    name = "pytorch-xpu"
    url = "https://download.pytorch.org/whl/xpu"
    explicit = true
    ```

`explicit = true`를 사용하여 인덱스가 `torch`, `torchvision` 등 PyTorch 관련 패키지에 _만_ 사용되도록 하는 것을
권장합니다. `jinja2` 같은 일반 의존성은 계속 기본 인덱스(PyPI)에서 가져와야 합니다.

<!-- TODO(tk): Show `uv add --index <name>` once index-by-name is stable. -->

다음으로 `torch`와 `torchvision`이 원하는 인덱스를 가리키도록 `pyproject.toml`을 업데이트합니다:

=== "CPU-only"

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-cpu" },
    ]
    torchvision = [
      { index = "pytorch-cpu" },
    ]
    ```

=== "CUDA 11.8"

    PyTorch는 macOS용 CUDA 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, Linux와 Windows에서는
    PyTorch 인덱스를 사용하고 macOS에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-cu118", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    torchvision = [
      { index = "pytorch-cu118", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    ```

=== "CUDA 12.6"

    PyTorch는 macOS용 CUDA 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, PyTorch 인덱스를 Linux와
    Windows로 제한하고 macOS에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-cu126", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    torchvision = [
      { index = "pytorch-cu126", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    ```

=== "CUDA 12.8"

    PyTorch는 macOS용 CUDA 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, PyTorch 인덱스를 Linux와
    Windows로 제한하고 macOS에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-cu128", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    torchvision = [
      { index = "pytorch-cu128", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    ```

=== "CUDA 13.0"

    PyTorch는 macOS용 CUDA 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, PyTorch 인덱스를 Linux와
    Windows로 제한하고 macOS에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-cu130", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    torchvision = [
      { index = "pytorch-cu130", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    ```

=== "ROCm 7.2"

    PyTorch는 macOS나 Windows용 ROCm 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, PyTorch
    인덱스를 Linux로 제한하고 macOS와 Windows에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
    ]
    torchvision = [
      { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
    ]
    # ROCm support relies on both Triton packages, which should also be installed from
    # the PyTorch index (and included in `project.dependencies`).
    pytorch-triton-rocm = [
      { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
    ]
    triton-rocm = [
      { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
    ]
    ```

=== "Intel GPUs"

    PyTorch는 macOS용 Intel GPU 빌드를 게시하지 않습니다. 따라서 `sys_platform`을 조건으로 사용하여, PyTorch 인덱스를
    Linux와 Windows로 제한하고 macOS에서는 PyPI로 대체하도록 uv에 지시합니다:

    ```toml
    [tool.uv.sources]
    torch = [
      { index = "pytorch-xpu", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    torchvision = [
      { index = "pytorch-xpu", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    # Intel GPU support relies on `triton-xpu`, which should also be installed from the PyTorch index
    # (and included in `project.dependencies`).
    triton-xpu = [
      { index = "pytorch-xpu", marker = "sys_platform == 'linux' or sys_platform == 'win32'" },
    ]
    ```

전체 예제로, 다음 프로젝트는 모든 플랫폼에서 PyTorch의 CPU 전용 빌드를 사용합니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14.0"
dependencies = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
]

[tool.uv.sources]
torch = [
    { index = "pytorch-cpu" },
]
torchvision = [
    { index = "pytorch-cpu" },
]

[[tool.uv.index]]
name = "pytorch-cpu"
url = "https://download.pytorch.org/whl/cpu"
explicit = true
```

## 환경 마커로 가속기 구성하기

한 환경(예: macOS와 Windows)에서는 CPU 전용 빌드를, 다른 환경(예: Linux)에서는 CUDA 지원 빌드를 사용하고 싶은 경우가
있습니다.

`tool.uv.sources`에서 환경 마커를 사용하여 플랫폼마다 원하는 인덱스를 지정할 수 있습니다. 예를 들어 다음 구성은
Linux에서는 PyTorch의 CUDA 지원 빌드를, 다른 모든 플랫폼(예: macOS와 Windows)에서는 CPU 전용 빌드를 사용합니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14.0"
dependencies = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
]

[tool.uv.sources]
torch = [
  { index = "pytorch-cpu", marker = "sys_platform != 'linux'" },
  { index = "pytorch-cu130", marker = "sys_platform == 'linux'" },
]
torchvision = [
  { index = "pytorch-cpu", marker = "sys_platform != 'linux'" },
  { index = "pytorch-cu130", marker = "sys_platform == 'linux'" },
]

[[tool.uv.index]]
name = "pytorch-cpu"
url = "https://download.pytorch.org/whl/cpu"
explicit = true

[[tool.uv.index]]
name = "pytorch-cu130"
url = "https://download.pytorch.org/whl/cu130"
explicit = true
```

마찬가지로 다음 구성은 Linux에서는 PyTorch의 AMD GPU 빌드를, Windows와 macOS에서는 (PyPI로 대체하여) CPU 전용 빌드를
사용합니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14.0"
dependencies = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
  "pytorch-triton-rocm>=3.5.1 ; sys_platform == 'linux'",
  "triton-rocm>=3.6.0 ; sys_platform == 'linux'",
]

[tool.uv.sources]
torch = [
  { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
]
torchvision = [
  { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
]
pytorch-triton-rocm = [
  { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
]
triton-rocm = [
  { index = "pytorch-rocm", marker = "sys_platform == 'linux'" },
]

[[tool.uv.index]]
name = "pytorch-rocm"
url = "https://download.pytorch.org/whl/rocm7.2"
explicit = true
```

또는 Intel GPU 빌드의 경우는 다음과 같습니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14.0"
dependencies = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
  "triton-xpu>=3.7.0 ; sys_platform == 'win32' or sys_platform == 'linux'",
]

[tool.uv.sources]
torch = [
  { index = "pytorch-xpu", marker = "sys_platform == 'win32' or sys_platform == 'linux'" },
]
torchvision = [
  { index = "pytorch-xpu", marker = "sys_platform == 'win32' or sys_platform == 'linux'" },
]
triton-xpu = [
  { index = "pytorch-xpu", marker = "sys_platform == 'win32' or sys_platform == 'linux'" },
]

[[tool.uv.index]]
name = "pytorch-xpu"
url = "https://download.pytorch.org/whl/xpu"
explicit = true
```

## 선택적 의존성으로 가속기 구성하기

어떤 경우에는 CPU 전용 빌드를, 다른 경우에는 CUDA 지원 빌드를 사용하되, 사용자가 제공하는 extra로 선택을 전환하고 싶을
수 있습니다(예: `uv sync --extra cpu`와 `uv sync --extra cu130`).

`tool.uv.sources`에서 extra 마커를 사용하여 활성화된 extra마다 원하는 인덱스를 지정할 수 있습니다. 예를 들어 다음
구성은 `uv sync --extra cpu`에는 PyTorch의 CPU 전용 빌드를, `uv sync --extra cu130`에는 CUDA 지원 빌드를
사용합니다:

```toml
[project]
name = "project"
version = "0.1.0"
requires-python = ">=3.14.0"
dependencies = []

[project.optional-dependencies]
cpu = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
]
cu130 = [
  "torch>=2.11.0",
  "torchvision>=0.26.0",
]

[tool.uv]
conflicts = [
  [
    { extra = "cpu" },
    { extra = "cu130" },
  ],
]

[tool.uv.sources]
torch = [
  { index = "pytorch-cpu", extra = "cpu" },
  { index = "pytorch-cu130", extra = "cu130" },
]
torchvision = [
  { index = "pytorch-cpu", extra = "cpu" },
  { index = "pytorch-cu130", extra = "cu130" },
]

[[tool.uv.index]]
name = "pytorch-cpu"
url = "https://download.pytorch.org/whl/cpu"
explicit = true

[[tool.uv.index]]
name = "pytorch-cu130"
url = "https://download.pytorch.org/whl/cu130"
explicit = true
```

!!! note

    macOS에서는 GPU 가속 빌드를 사용할 수 없으므로, macOS에서 `cu130` extra를 활성화하면 위 구성은 설치에 실패합니다.

## GPU 지원 PyTorch 확장 설치하기

PyTorch 생태계의 많은 패키지에는 특정 CUDA와 PyTorch 버전 조합용으로 컴파일된 GPU 지원 확장이 포함되어 있습니다. 이런
패키지를 소스에서 빌드하려면 CUDA 개발 툴킷과 추가 빌드 구성이 필요한 경우가 많습니다.

[Astral GPU 인덱스](https://wheels.astral.sh/)는 다양한 Python, CUDA, PyTorch 버전에 대해 `flash-attn`,
`deepspeed`, `deep-gemm`, `torch-scatter`, `vllm` 같은 패키지의 미리 빌드된 wheel을 제공합니다.

CUDA 12.8용 인덱스에서 `flash-attn`을 설치하려면 다음을 실행하세요:

```console
$ uv add flash-attn --index astral-cu128=https://wheels.astral.sh/simple/cu128/
```

이 명령은 프로젝트의 의존성에 `flash-attn`을 추가하고, Astral GPU 인덱스를 구성하고, `flash-attn`을 그 인덱스에
고정합니다.

PyTorch 인덱스와 마찬가지로 `explicit = true`를 설정하여, Astral GPU 인덱스를 명시적으로 고정된 패키지에만
제한하세요:

```toml title="pyproject.toml"
[tool.uv.sources]
flash-attn = { index = "astral-cu128" }

[[tool.uv.index]]
name = "astral-cu128"
url = "https://wheels.astral.sh/simple/cu128/"
explicit = true
```

각 Astral GPU 인덱스는 특정 CUDA 버전을 대상으로 하며, wheel은 특정 PyTorch 버전용으로 빌드됩니다. 예를 들어 로컬
버전이 `+cu.12.8.torch.2.11`인 wheel은 CUDA 12.8과 PyTorch 2.11용으로 빌드된 것입니다. 사용 중인 Python 버전, 플랫폼,
CUDA 버전, PyTorch 설치본에 맞는 인덱스와 wheel을 선택하세요.

사용 가능한 패키지, CUDA 버전, PyTorch 버전은 [Astral GPU 인덱스](https://wheels.astral.sh/)를 참조하세요.

## `uv pip` 인터페이스

위 예제들은 uv의 프로젝트 인터페이스(`uv lock`, `uv sync`, `uv run` 등)를 중심으로 하지만, `uv pip` 인터페이스로도
PyTorch를 설치할 수 있습니다.

PyTorch는 주어진 대상 구성에 맞는 pip 명령을 알려 주는
[전용 인터페이스](https://pytorch.org/get-started/locally/)를 제공합니다. 예를 들어 Linux에서 안정 버전의 CPU 전용
PyTorch를 다음과 같이 설치할 수 있습니다:

```shell
$ pip3 install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
```

uv에서 같은 워크플로를 사용하려면 `pip3`를 `uv pip`으로 바꾸세요:

```shell
$ uv pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu
```

## 자동 백엔드 선택

uv는 명령줄 인자 `--torch-backend=auto`(또는 환경 변수 `UV_TORCH_BACKEND=auto`)를 통해 적절한 PyTorch 인덱스를
자동으로 선택하는 기능을 지원합니다. 예:

```shell
$ # With a command-line argument.
$ uv pip install torch --torch-backend=auto

$ # With an environment variable.
$ UV_TORCH_BACKEND=auto uv pip install torch
```

활성화하면 uv는 설치된 CUDA 드라이버, AMD GPU 버전, Intel GPU의 존재 여부를 조회한 다음, 관련된 모든 패키지(예:
`torch`, `torchvision` 등)에 가장 호환성이 높은 PyTorch 인덱스를 사용합니다. 그러한 GPU를 찾지 못하면 uv는 CPU 전용
인덱스로 대체합니다. PyTorch 생태계 밖의 패키지에 대해서는 기존 인덱스 구성을 계속 따릅니다.

`--torch-backend=cu130`(또는 `UV_TORCH_BACKEND=cu130`)으로 특정 백엔드(예: CUDA 13.0)를 선택할 수도 있습니다:

```shell
$ # With a command-line argument.
$ uv pip install torch torchvision --torch-backend=cu130

$ # With an environment variable.
$ UV_TORCH_BACKEND=cu130 uv pip install torch torchvision
```

현재 `--torch-backend`는 `uv pip` 인터페이스에서만 사용할 수 있습니다.
