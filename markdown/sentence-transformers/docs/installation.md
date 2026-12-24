<!-- 원문: https://www.sbert.net/docs/installation.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 설치

**Python 3.10 이상**, **[PyTorch 2.2 이상](https://pytorch.org/get-started/locally/)**, **[transformers v5.0 이상](https://github.com/huggingface/transformers)**을 권장합니다. Sentence Transformers를 설치하는 추가 옵션은 여러 가지입니다.

- **기본:** 텍스트 모델을 불러오고 저장하고 추론(즉, 임베딩 얻기)할 수 있습니다.
- **이미지:** 이미지를 처리하는 모델(예: CLIP, VLM 기반 모델)에 필요한 의존성을 추가합니다.
- **오디오:** 오디오 입력을 처리하는 모델에 필요한 의존성을 추가합니다.
- **비디오:** 비디오 입력을 처리하는 모델에 필요한 의존성을 추가합니다.
- **학습:** 모델 학습과 파인튜닝에 필요한 의존성을 추가합니다.
- **ONNX:** ONNX 백엔드로 모델을 불러오고 저장하고 추론하고 최적화하고 양자화하는 데 필요한 의존성을 추가합니다.
- **OpenVINO:** OpenVINO 백엔드로 모델을 불러오고 저장하고 추론하는 데 필요한 의존성을 추가합니다.
- **개발**: 위의 모든 것과 Sentence Transformers 개발에 필요한 의존성을 추가합니다. [편집 가능 설치](#editable-install)를 참고하세요.


설치한 뒤에는 [Hugging Face에 로그인](#log-in-to-hugging-face)하는 것을 권장합니다. Hugging Face Hub의 요청 한도가 높아지고, 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트에 접근할 수 있습니다.

## uv로 설치

=== "Default"

    ```text
    uv pip install -U sentence-transformers
    ```

=== "Image"

    ```text
    uv pip install -U "sentence-transformers[image]"
    ```

=== "Audio"

    ```text
    uv pip install -U "sentence-transformers[audio]"
    ```

=== "Video"

    ```text
    uv pip install -U "sentence-transformers[video]"
    ```

=== "Training"

    ```text
    uv pip install -U "sentence-transformers[train]"
    ```

    학습 로그를 추적하기 위해 [Weights and Biases](https://wandb.ai/)나 [Trackio](https://github.com/gradio-app/trackio)를 사용하려면 `wandb` 또는 `trackio`도 설치해야 합니다 **(권장)**.

    ```text
    uv pip install trackio
    ```

    학습 중 탄소 배출량을 추적하고 이 정보를 모델 카드에 자동으로 포함하려면 `codecarbon`도 설치하세요 **(권장)**.

    ```text
    uv pip install codecarbon
    ```

    학습할 때 Training Arguments의 `report_to`에 모듈 이름을 추가하는 것을 잊지 마세요. 그러지 않으면 사용되지 않습니다.

=== "ONNX"

    GPU와 CPU용:

    ```text
    uv pip install -U "sentence-transformers[onnx-gpu]"
    ```

    CPU 전용:

    ```text
    uv pip install -U "sentence-transformers[onnx]"
    ```

=== "OpenVINO"

    ```text
    uv pip install -U "sentence-transformers[openvino]"
    ```

=== "Development"

    ```text
    uv pip install -U "sentence-transformers[dev]"
    ```


## pip로 설치

=== "Default"

    ```text
    pip install -U sentence-transformers
    ```

=== "Image"

    ```text
    pip install -U "sentence-transformers[image]"
    ```

=== "Audio"

    ```text
    pip install -U "sentence-transformers[audio]"
    ```

=== "Video"

    ```text
    pip install -U "sentence-transformers[video]"
    ```

=== "Training"

    ```text
    pip install -U "sentence-transformers[train]"
    ```

    학습 로그를 추적하기 위해 [Weights and Biases](https://wandb.ai/)나 [Trackio](https://github.com/gradio-app/trackio)를 사용하려면 `wandb` 또는 `trackio`도 설치해야 합니다 **(권장)**.

    ```text
    pip install trackio
    ```

    학습 중 탄소 배출량을 추적하고 이 정보를 모델 카드에 자동으로 포함하려면 `codecarbon`도 설치하세요 **(권장)**.

    ```text
    pip install codecarbon
    ```

    학습할 때 Training Arguments의 `report_to`에 모듈 이름을 추가하는 것을 잊지 마세요. 그러지 않으면 사용되지 않습니다.

=== "ONNX"

    GPU와 CPU용:

    ```text
    pip install -U "sentence-transformers[onnx-gpu]"
    ```

    CPU 전용:

    ```text
    pip install -U "sentence-transformers[onnx]"
    ```

=== "OpenVINO"

    ```text
    pip install -U "sentence-transformers[openvino]"
    ```

=== "Development"

    ```text
    pip install -U "sentence-transformers[dev]"
    ```


## Conda로 설치

기본 패키지는 conda-forge에서 제공합니다. 추가 옵션(예: `[image]`, `[train]`)은 pip의 개념이며 conda에서는 제공되지 않으므로 pip로 설치합니다.

=== "Default"

    ```text
    conda install -c conda-forge sentence-transformers
    ```

=== "Image"

    ```text
    pip install -U "sentence-transformers[image]"
    ```

=== "Audio"

    ```text
    pip install -U "sentence-transformers[audio]"
    ```

=== "Video"

    ```text
    pip install -U "sentence-transformers[video]"
    ```

=== "Training"

    ```text
    conda install -c conda-forge sentence-transformers accelerate datasets
    ```

    학습 로그를 추적하기 위해 [Weights and Biases](https://wandb.ai/)나 [Trackio](https://github.com/gradio-app/trackio)를 사용하려면 `wandb` 또는 `trackio`도 설치해야 합니다 **(권장)**.

    ```text
    pip install trackio
    ```

    학습 중 탄소 배출량을 추적하고 이 정보를 모델 카드에 자동으로 포함하려면 `codecarbon`도 설치하세요 **(권장)**.

    ```text
    pip install codecarbon
    ```

    학습할 때 Training Arguments의 `report_to`에 모듈 이름을 추가하는 것을 잊지 마세요. 그러지 않으면 사용되지 않습니다.

=== "ONNX"

    GPU와 CPU용:

    ```text
    pip install -U "sentence-transformers[onnx-gpu]"
    ```

    CPU 전용:

    ```text
    pip install -U "sentence-transformers[onnx]"
    ```

=== "OpenVINO"

    ```text
    pip install -U "sentence-transformers[openvino]"
    ```

=== "Development"

    ```text
    conda install -c conda-forge sentence-transformers accelerate datasets pre-commit pytest ruff
    ```


## 소스에서 설치

최신 안정 릴리스 대신 최첨단 `main` 브랜치를 사용하려면 소스에서 `sentence-transformers`를 직접 설치할 수 있습니다.

=== "Default"

    ```text
    pip install git+https://github.com/huggingface/sentence-transformers.git
    ```

=== "Image"

    ```text
    pip install -U "sentence-transformers[image] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

=== "Audio"

    ```text
    pip install -U "sentence-transformers[audio] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

=== "Video"

    ```text
    pip install -U "sentence-transformers[video] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

=== "Training"

    ```text
    pip install -U "sentence-transformers[train] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

    학습 로그를 추적하기 위해 [Weights and Biases](https://wandb.ai/)나 [Trackio](https://github.com/gradio-app/trackio)를 사용하려면 `wandb` 또는 `trackio`도 설치해야 합니다 **(권장)**.

    ```text
    pip install trackio
    ```

    학습 중 탄소 배출량을 추적하고 이 정보를 모델 카드에 자동으로 포함하려면 `codecarbon`도 설치하세요 **(권장)**.

    ```text
    pip install codecarbon
    ```

    학습할 때 Training Arguments의 `report_to`에 모듈 이름을 추가하는 것을 잊지 마세요. 그러지 않으면 사용되지 않습니다.

=== "ONNX"

    GPU와 CPU용:

    ```text
    pip install -U "sentence-transformers[onnx-gpu] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

    CPU 전용:

    ```text
    pip install -U "sentence-transformers[onnx] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

=== "OpenVINO"

    ```text
    pip install -U "sentence-transformers[openvino] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```

=== "Development"

    ```text
    pip install -U "sentence-transformers[dev] @ git+https://github.com/huggingface/sentence-transformers.git"
    ```


## Hugging Face에 로그인

모델이나 데이터세트를 내려받기 전에 Hugging Face에 로그인하는 것을 권장합니다. 로그인하면 무료 계정이라도 [Hugging Face Hub 요청 한도가 높아지고](https://huggingface.co/docs/hub/rate-limits), 계정이 읽을 수 있는 비공개 또는 접근 제한 모델과 데이터세트를 내려받을 수 있습니다. 접근 제한이 없는 공개 모델은 로그인하지 않아도 내려받을 수 있습니다.

터미널에서 다음 명령을 실행하고 안내를 따르세요. `hf` 명령은 Sentence Transformers의 의존성인 `huggingface_hub`에 포함되어 있습니다.

```bash
hf auth login
```

또는 Python이나 노트북에서 로그인합니다.

```python
from huggingface_hub import login

login()
```

Sentence Transformers는 기본적으로 저장된 자격 증명을 자동으로 사용하므로 같은 코드로 계속 모델을 불러올 수 있습니다. 로그인 상태를 확인하려면 `hf auth whoami`를 실행하세요.

서버, 컨테이너, CI에서는 Python을 시작하기 전에 [`HF_TOKEN` 환경 변수](https://huggingface.co/docs/huggingface_hub/package_reference/environment_variables#hf_token)로 Hugging Face 액세스 토큰을 제공하세요. 이 값은 저장된 토큰보다 우선합니다.

모델과 데이터세트를 내려받는 데는 읽기 권한이 있는 토큰이면 충분합니다. 모델을 업로드하려면 대상 저장소에 대한 쓰기 권한이 필요합니다. 토큰은 [Hugging Face 설정](https://huggingface.co/settings/tokens)에서 만들고, 자세한 내용은 [토큰 권한](https://huggingface.co/docs/hub/security-tokens)을 참고하세요. 접근 제한 모델은 계정이 해당 모델에 대한 접근 권한도 받은 상태여야 합니다.

자세한 내용은 [Hugging Face 인증 가이드](https://huggingface.co/docs/huggingface_hub/quick-start#authentication)를 참고하세요.

## 편집 가능 설치

`sentence-transformers`를 수정하려면 편집 가능 설치가 필요합니다. 다음 명령으로 저장소를 복제하고 설치하세요.

```
git clone https://github.com/huggingface/sentence-transformers
cd sentence-transformers
pip install -e ".[train,dev]"
```

이 명령은 새 `sentence-transformers` 폴더를 Python 라이브러리 경로와 연결하므로, `sentence-transformers`를 임포트할 때 이 폴더가 사용됩니다.

## CUDA를 지원하는 PyTorch 설치

GPU/CUDA를 사용하려면 CUDA를 지원하는 PyTorch를 설치해야 합니다. 설치 단계는 [PyTorch - 시작하기](https://pytorch.org/get-started/locally/)를 따르세요.
