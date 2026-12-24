<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/installation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설치

Transformers는 [PyTorch](https://pytorch.org/get-started/locally/)와 함께 동작합니다. Python 3.11+와 PyTorch 2.6+에서 테스트했습니다.

## 가상 환경

[uv](https://docs.astral.sh/uv/)는 매우 빠른 Rust 기반 Python 패키지 및 프로젝트 관리자입니다. 서로 다른 프로젝트를 관리하고 의존성 간의 호환성 문제를 피하기 위해 기본적으로 [가상 환경](https://docs.astral.sh/uv/pip/environments/)이 필요합니다.

[pip](https://pip.pypa.io/en/stable/)를 그대로 대체해 사용할 수 있지만, pip를 선호한다면 아래 명령에서 `uv`를 제거하세요.

!!! tip

    uv를 설치하려면 uv [설치](https://docs.astral.sh/uv/guides/install-python/) 문서를 참고하세요.


Transformers를 설치할 가상 환경을 만듭니다.

```bash
uv venv .env
source .env/bin/activate
```

## Python

다음 명령으로 Transformers를 설치합니다.

[uv](https://docs.astral.sh/uv/)는 빠른 Rust 기반 Python 패키지 및 프로젝트 관리자입니다.


=== "CUDA"

    NVIDIA GPU(CUDA)용 PyTorch와 함께 Transformers를 설치하려면 [PyTorch](https://pytorch.org/get-started/locally)에 맞는 CUDA 드라이버를 설치하세요.

    시스템이 NVIDIA GPU를 감지하는지 확인하려면 아래 명령을 실행합니다.

    ```bash
    nvidia-smi
    ```

    ```bash
    uv pip install "transformers[torch]"
    ```

=== "NVIDIA Spark (ARM64)"

    ARM64를 실행하는 NVIDIA Spark 디바이스(RTX Spark 노트북 등)에 PyTorch와 함께 Transformers를 설치하려면 NVIDIA PyPI 인덱스에서 PyTorch를 설치하세요. 이 디바이스에는 NVIDIA의 ARM64용 PyTorch 빌드가 필요하며, 기본 PyPI 인덱스나 표준 PyTorch 휠 인덱스에서는 제공되지 않습니다.

    시스템이 NVIDIA GPU를 감지하는지 확인하려면 아래 명령을 실행합니다.

    ```bash
    nvidia-smi
    ```

    NVIDIA PyPI 인덱스에서 PyTorch를 설치한 다음 Transformers를 설치합니다.

    ```bash
    uv pip install torch --index-url https://pypi.nvidia.com
    uv pip install transformers
    ```

=== "CPU"

    CPU 전용 Transformers를 설치하려면 다음 명령을 실행합니다.

    ```bash
    uv pip install torch --index-url https://download.pytorch.org/whl/cpu
    uv pip install transformers
    ```

=== "Intel GPU (XPU)"

    Intel GPU(XPU)용 PyTorch와 함께 Transformers를 설치하려면 알맞은 [PyTorch용 Intel GPU(XPU) 드라이버](https://www.intel.com/content/www/us/en/developer/articles/tool/pytorch-prerequisites-for-intel-gpu/2-13.html)를 설치하고 Intel GPU(XPU) PyTorch 인덱스 URL을 추가합니다.

    드라이버를 설치한 후 아래 명령을 실행해 [시스템이 Intel GPU를 감지하는지 확인](https://dgpu-docs.intel.com/driver/verification.html)합니다.

    ```bash
    xpu-smi
    ```

    ```bash
    uv pip install "transformers[torch]" --extra-index-url https://download.pytorch.org/whl/xpu
    ```


다음 명령으로 설치가 성공했는지 테스트합니다. 제공된 텍스트의 레이블과 점수가 반환되어야 합니다.

```bash
python -c "from transformers import pipeline; print(pipeline('sentiment-analysis')('hugging face is the best'))"
[{'label': 'POSITIVE', 'score': 0.9998704791069031}]
```

### 소스에서 설치하기

소스에서 설치하면 라이브러리의 *안정* 버전이 아니라 *최신* 버전이 설치됩니다. Transformers의 가장 최근 변경 사항을 사용할 수 있으며, 최신 기능을 실험하거나 아직 안정 버전에 공식 릴리스되지 않은 버그 수정을 사용할 때 유용합니다.

단점은 최신 버전이 항상 안정적이지는 않을 수 있다는 것입니다. 문제가 발생하면 최대한 빨리 수정할 수 있도록 [GitHub 이슈](https://github.com/huggingface/transformers/issues)를 열어 주세요.

다음 명령으로 소스에서 설치합니다.

```bash
uv pip install git+https://github.com/huggingface/transformers
```

아래 명령으로 설치가 성공했는지 확인합니다. 제공된 텍스트의 레이블과 점수가 반환되어야 합니다.

```bash
python -c "from transformers import pipeline; print(pipeline('sentiment-analysis')('hugging face is the best'))"
[{'label': 'POSITIVE', 'score': 0.9998704791069031}]
```

### 편집 가능한 설치

[편집 가능한 설치](https://pip.pypa.io/en/stable/topics/local-project-installs/#editable-installs)는 Transformers를 로컬에서 개발할 때 유용합니다. 파일을 복사하는 대신 로컬의 Transformers 사본을 Transformers [저장소](https://github.com/huggingface/transformers)에 연결합니다. 파일은 Python의 임포트 경로에 추가됩니다.

```bash
git clone https://github.com/huggingface/transformers.git
cd transformers
uv pip install -e .
```

!!! warning

    계속 사용하려면 로컬 Transformers 폴더를 유지해야 합니다.


다음 명령으로 로컬 Transformers 버전을 메인 저장소의 최신 변경 사항으로 업데이트합니다.

```bash
cd ~/transformers/
git pull
```

## conda

[conda](https://docs.conda.io/projects/conda/en/stable/#)는 언어에 구애받지 않는 패키지 관리자입니다. 새로 만든 가상 환경에 [conda-forge](https://anaconda.org/conda-forge/transformers) 채널에서 Transformers를 설치합니다.

```bash
conda install conda-forge::transformers
```

## 설정하기

설치한 후 Transformers 캐시 위치를 설정하거나 라이브러리를 오프라인으로 사용하도록 설정할 수 있습니다.

### 캐시 디렉터리

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 사전 학습된 모델을 불러오면 모델을 Hub에서 다운로드해 로컬에 캐시합니다.

커밋 해시를 전달하면 Transformers는 해당 커밋의 파일에 로컬 캐시를 사용하며, 파일마다(없는 것으로 알려진 파일 포함) Hub를 다시 확인하지 않습니다. 리비전을 지정하지 않았을 때의 기본 동작입니다.

브랜치나 태그를 전달하면 Transformers는 불러오기를 시작할 때 Hub에 한 번 연결해 커밋을 고른 다음, 그 커밋의 파일에 같은 방식으로 캐시를 사용합니다.

셸 환경 변수 `HF_HUB_CACHE`로 지정되는 기본 디렉터리는 `~/.cache/huggingface/hub`입니다. Windows의 기본 디렉터리는 `C:\Users\username\.cache\huggingface\hub`입니다.

다른 디렉터리에 모델을 캐시하려면 다음 셸 환경 변수의 경로를 변경합니다(우선순위 순).

1. [HF_HUB_CACHE](https://hf.co/docs/huggingface_hub/package_reference/environment_variables#hfhubcache)(기본값)
2. [HF_HOME](https://hf.co/docs/huggingface_hub/package_reference/environment_variables#hfhome)
3. [XDG_CACHE_HOME](https://hf.co/docs/huggingface_hub/package_reference/environment_variables#xdgcachehome) + `/huggingface`(`HF_HOME`이 설정되지 않은 경우에만)

### 오프라인 모드

오프라인이나 방화벽 환경에서 Transformers를 사용하려면 파일을 미리 다운로드해 캐시해 두어야 합니다. `snapshot_download` 메서드로 Hub에서 모델 저장소를 다운로드하세요.

!!! tip

    Hub에서 파일을 다운로드하는 더 많은 옵션은 [Hub에서 파일 다운로드하기](https://hf.co/docs/huggingface_hub/guides/download) 가이드를 참고하세요. 특정 리비전의 파일을 다운로드하거나, CLI로 다운로드하거나, 저장소에서 다운로드할 파일을 필터링할 수도 있습니다.


```py
from huggingface_hub import snapshot_download

snapshot_download(repo_id="meta-llama/Llama-2-7b-hf", repo_type="model")
```

모델을 불러올 때 Hub로의 HTTP 호출을 막으려면 환경 변수 `HF_HUB_OFFLINE=1`을 설정합니다.

캐시된 파일만 불러오는 또 다른 방법은 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `local_files_only=True`를 설정하는 것입니다.

```py
from transformers import LlamaForCausalLM

model = LlamaForCausalLM.from_pretrained("./path/to/local/directory", local_files_only=True)
```

이전의 온라인 불러오기에서 브랜치나 태그와 커밋의 대응 관계를 캐시에 저장했다면, 오프라인 모드(또는 `local_files_only=True`)에서도 브랜치나 태그를 커밋으로 바꿀 수 있습니다. 대응 관계가 저장된 적이 없으면 Transformers는 요청한 브랜치나 태그를 그대로 유지하고 일반 오프라인 불러오기를 계속합니다. 캐시 적중이나 파일 누락 오류는 일반 오프라인 불러오기와 같습니다.
