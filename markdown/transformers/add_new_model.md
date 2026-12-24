<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/add_new_model | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기존 방식의 모델 기여

!!! tip

    먼저 더 [모듈식](modular_transformers.md)인 접근 방식으로 새 모델을 추가해 보세요. 이렇게 하면 Transformers에 모델을 기여하기가 훨씬 쉬워집니다!


Transformers의 많은 모델은 개발자와 연구자가 기여한 것입니다. 오픈 소스를 우선하는 프로젝트로서, 커뮤니티가 능동적이고 독립적으로 더 많은 모델을 추가할 수 있도록 힘을 쏟고 있습니다.

Transformers에 모델을 추가하면 다음을 배우게 됩니다.

- 오픈 소스 모범 사례에 관한 자세한 내용
- 모델의 아키텍처
- Transformers의 설계 원칙
- 대규모 모델을 효율적으로 테스트하는 방법
- [Black](https://black.readthedocs.io/en/stable/)과 [Ruff](https://docs.astral.sh/ruff/) 같은 Python 유틸리티를 사용해 깔끔하고 읽기 쉬운 코드를 만드는 방법

어렵지만 보람 있는 과정입니다.

이 가이드에서는 예제 PyTorch 모델 BrandNewLlama를 Transformers에 추가하는 과정을 안내합니다. 시작하기 전에 라이브러리에 익숙해지는 것이 좋습니다.

## Transformers 개요

Transformers는 고유한 철학과 설계 선택을 가진, 주관이 뚜렷한 라이브러리입니다. 이런 선택은 Transformers를 지속 가능하게 확장하고 유지 관리하는 데 도움이 됩니다.

!!! tip

    설계 원칙에 관한 자세한 내용은 [철학](philosophy.md) 문서에서 알아보세요.


이런 설계 선택의 예는 다음과 같습니다.

- 과도한 추상화보다 합성
- 가독성과 접근성을 크게 높인다면 중복 코드가 항상 나쁜 것은 아님
- 모델 파일은 자체 완결적이며, 필요한 모든 모델 코드는 `modeling_mymodel.py` 파일에 있음

이런 설계 선택은 모델과 상호 작용하는 *모든 사람에게* 중요합니다. 읽고, 이해하고, 수정하기가 더 쉽습니다.

이 절에서는 모델 클래스와 설정 클래스가 상호 작용하는 방식과 Transformers 코드 스타일을 설명합니다.

### 모델과 설정

모든 Transformers 모델은 기본 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) 및 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig) 클래스에서 상속합니다. 설정은 모델의 청사진입니다.

코드의 가독성을 유지하기 위해 어떤 모델이든 추상화 수준은 두 단계를 넘지 않습니다. 여기서 예로 든 모델 BrandNewLlama는 `BrandNewLlamaPreTrainedModel`과 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)에서 상속합니다. 새 모델이 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)와 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained) 메서드를 사용할 수 있도록 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)에만 의존하는 것이 중요합니다.

forward 메서드 같은 다른 중요한 함수는 `modeling.py` 파일에 정의합니다.

추상화를 낮게 유지하기 위해 특정 모델 헤드(예: 시퀀스 분류 또는 언어 모델링)는 기본 모델에서 상속하지 말고 순전파에서 기본 모델을 호출해야 합니다.

새 모델에는 `BrandNewLlamaConfig` 같은 설정이 필요하며, 이는 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)의 어트리뷰트로 저장됩니다.

```py
model = BrandNewLlamaModel.from_pretrained("username/brand_new_llama")
model.config
```

[`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)와 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained) 메서드를 제공합니다.

[`PreTrainedModel.save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)를 사용하면 [`PreTrainedConfig.save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained)를 자동으로 호출하므로 모델과 설정이 함께 저장됩니다.

모델은 `model.safetensors` 파일에, 설정은 `config.json` 파일에 저장됩니다.

### 코드 스타일

Transformers는 더 추상화된 코드 스타일보다 깔끔하고 읽기 쉬운 코드를 선호합니다. 코드 스타일 선택의 예는 다음과 같습니다.

- 코드는 영어를 사용하지 않는 사용자도 이해할 수 있어야 합니다. 설명적인 변수 이름을 고르고 약어를 피하세요. 예를 들어 "act"보다 "activation"이 낫습니다. for 루프의 인덱스가 아니라면 한 글자 변수 이름은 되도록 사용하지 마세요.

- 더 길더라도 짧은 코드보다 명시적인 코드를 선호합니다.

- [nn.Sequential](https://pytorch.org/docs/stable/generated/torch.nn.Sequential.html)을 서브클래싱하지 마세요. 대신 print 문이나 중단점으로 코드를 빠르게 디버깅할 수 있도록 [nn.Module](https://pytorch.org/docs/stable/generated/torch.nn.Module.html#torch.nn.Module)을 서브클래싱하세요.

- 함수 시그니처에는 타입 어노테이션이 있어야 합니다. 그렇지 않다면 더 이해하기 쉽도록 좋은 변수 이름을 사용하세요.

## 새 모델 추가 이슈

특정 모델을 추가하려면 [New model addition](https://github.com/huggingface/transformers/issues/new?assignees=&labels=New+model&template=new-model-addition.yml) 이슈를 여세요.

!!! tip

    기존 모델 요청을 보고 추가하려면 GitHub에서 [New model](https://github.com/huggingface/transformers/labels/New%20model) 레이블로 필터링하세요.


이제 BrandNewLlama에 익숙해질 차례입니다. 모델의 연구 논문을 읽으면 기술적 설계와 구현을 이해하는 데 도움이 됩니다. 이론적인 세부 사항에 너무 신경 쓸 필요는 없습니다. 대신 실용적인 부분에 집중하세요. 아래 질문을 읽기의 길잡이로 사용하세요.

- BrandNewLlama는 어떤 유형의 모델인가요? 인코더, 디코더, 인코더-디코더 모델 중 무엇인가요?
- BrandNewLlama는 어떤 작업에 사용할 수 있나요?
- BrandNewLlama는 다른 모델과 무엇이 다른가요?
- Transformers의 어떤 모델이 BrandNewLlama와 가장 비슷한가요?
- BrandNewLlama는 어떤 토크나이저를 사용하나요?

모델에 대해 더 알아보는 것 외에도, 아래 팁을 활용하면 모델을 더 빠르게 추가할 수 있습니다.

!!! tip

    기여자마다 Transformers에 모델을 추가하는 고유한 스타일과 워크플로가 있습니다. 예를 들어 [Gemma](https://github.com/huggingface/transformers/pull/29167)가 어떻게 추가되었는지 살펴보세요.


- 바퀴를 다시 발명하지 마세요! 시간을 들여 기존 모델과 토크나이저를 살펴보며 무엇을 복사하고 재사용할 수 있는지 확인하세요. [Grep](https://www.gnu.org/software/grep/)과 [ripgrep](https://github.com/BurntSushi/ripgrep)은 이를 위한 훌륭한 도구입니다.
- 이는 과학보다는 엔지니어링에 가까운 과제입니다. 모델의 이론적인 측면보다 더 실용적인 측면(예: 효율적인 디버깅 환경 설정)에 집중하세요.
- 도움을 요청하는 것을 망설이지 마세요! 언제든 지원하겠습니다. 🤗

## 개발 환경

[Transformers](https://github.com/huggingface/transformers) 저장소에서 **Fork** 버튼을 클릭해 작업할 자신만의 사본을 만드세요. 저장소를 로컬 디스크에 복제하고 기본 저장소를 리모트로 추가하세요.

```bash
git clone https://github.com/[your Github handle]/transformers.git
cd transformers
git remote add upstream https://github.com/huggingface/transformers.git
```

가상 환경을 만들고 "dev", 즉 개발 의존성과 함께 라이브러리를 [편집 가능 모드로 설치](installation.md#editable-install)하세요.

```bash
python -m venv .env
source .env/bin/activate
pip install -e ".[dev]"
```

Transformers가 커지면서 선택적 의존성의 수도 늘어나 이 명령이 실패할 수 있습니다. 이 경우 "quality" 의존성을 설치하세요. 딥러닝 프레임워크도 설치되어 있는지 확인하세요.

```bash
pip install -e ".[quality]"
```

상위 디렉터리로 돌아가 원본 BrandNewLlama 저장소를 복제하고 설치하세요.

```bash
git clone https://github.com/org_that_created_brand_new_llama_org/brand_new_llama.git
cd brand_new_bert
pip install -e .
```

Transformers 복제본으로 돌아와 BrandNewLlama 이식을 시작하세요.

```bash
cd transformers
```

원본 모델을 실행하는 디버깅 환경으로는 노트북([Google Colab](https://colab.research.google.com/notebooks/intro.ipynb) 또는 [Jupyter](https://jupyter.org/))과 로컬 Python 스크립트, 두 가지가 있습니다.

!!! warning

    비용이 많이 들 수 있으므로 원본 모델을 실행하기 위해 GPU 환경을 설정하는 것은 권장하지 않습니다. 대신 먼저 CPU 환경에서 작업해 모델이 Transformers에서 동작하는지 확인하세요. 동작하면 그다음 GPU에서 확인할 수 있습니다.


노트북은 코드를 셀 단위로 실행하기에 좋아 논리적 구성 요소를 서로 분리하는 데 도움이 됩니다. 중간 결과를 저장할 수 있으므로 디버깅 주기도 빨라질 수 있습니다. 다른 기여자와 함께 작업할 때 노트북을 공유할 수도 있습니다.

단점은 노트북에 익숙하지 않다면 적응하는 데 시간이 걸릴 수 있다는 것입니다.

!!! tip

    모델 아키텍처가 기존 모델과 동일하다면 기존 모델의 아키텍처를 재사용할 수 있으므로 [체크포인트 변환](#convert-checkpoints-to-transformers)으로 건너뛰세요.


아래 명령을 실행해 새 모델에 관한 기본 정보를 묻는 질문지를 시작하고 완료하세요. 이 명령은 조정이 필요한 모델 코드의 일부를 자동으로 생성해 과정을 빠르게 시작하게 해 줍니다.

```bash
transformers add-new-model-like
```

## 풀 리퀘스트 만들기

코드 조정을 시작하기 전에 풀 리퀘스트를 만들어 진행 상황을 추적하고 Transformers 팀의 피드백을 받으세요. 작업 중임이 분명히 드러나도록 풀 리퀘스트의 제목을 **[WIP] Add BrandNewLlama**로 지으세요.

메인 브랜치에서 설명적인 이름의 브랜치를 만드세요.

```bash
git checkout -b add_brand_new_bert
```

코드를 커밋한 다음 메인 브랜치를 가져와 리베이스하세요.

```bash
git add .
git commit
git fetch upstream
git rebase upstream/main
```

변경 사항을 브랜치에 푸시하고 **Compare & pull request**를 클릭해 GitHub에서 풀 리퀘스트를 여세요. 작업 중임을 나타내기 위해 풀 리퀘스트를 *초안*으로 여세요.

```bash
git push -u origin a-descriptive-name-for-my-changes
```

질문, 피드백, 의견, 리뷰를 위해 풀 리퀘스트에 관련 Hugging Face 팀원의 GitHub 핸들을 추가하세요. 팀원에게 원하는 코드의 특정 부분을 알려 주려면 **Files changed** 탭을 클릭한 다음 줄 번호 왼쪽의 **+**를 클릭해 댓글을 추가하세요. 질문이나 문제가 해결되면 **Resolve**를 클릭해 해결되었음을 표시하세요. 이렇게 하면 대화가 정돈되고 깔끔하게 유지됩니다.

주기적으로 작업을 커밋하고 푸시하며, 현재 메인 브랜치로 작업을 업데이트하는 것을 잊지 마세요.

```bash
git fetch upstream
git merge upstream/main
```

## 원본 체크포인트

먼저 원본 모델 구현을 다루는 데 시간을 들여 어떻게 동작하는지 이해하세요.

원본 모델 저장소에 문서가 부족하거나 코드베이스가 복잡하면 어려울 수 있습니다. 하지만 이를 Transformers에서 모델을 구현하는 동기로 삼으세요. 여러분의 기여로 모든 사람이 모델에 더 쉽게 접근하고 편하게 사용할 수 있게 됩니다!

다음을 수행해 원본 저장소를 파악하세요.

- 사전 학습된 가중치를 찾습니다.
- 사전 학습된 가중치를 모델에 불러오는 방법을 알아냅니다.
- 모델과 독립적으로 토크나이저를 실행하는 방법을 알아냅니다.
- 순전파 하나를 추적해 어떤 클래스와 함수가 필요한지 이해합니다. 아마도 이것이 구현해야 할 클래스와 함수의 전부일 것입니다.
- 모델의 중요한 구성 요소(모델 클래스, 모델 서브클래스, 셀프 어텐션 레이어 등)를 모두 찾습니다.
- 원본 저장소에서 모델을 디버깅하는 방법을 알아냅니다. print 문을 추가하거나, [ipdb](https://github.com/gotcha/ipdb) 같은 대화형 디버거 또는 [PyCharm](https://www.jetbrains.com/pycharm/) 같은 효율적인 통합 개발 환경(IDE)을 사용하세요.

Transformers에서 다시 구현하려면 원본 모델 안에서 무슨 일이 일어나는지 철저히 이해해야 하므로 마지막 항목이 특히 중요합니다. 문제가 생기면 원본 저장소에 이슈와 풀 리퀘스트를 자유롭게 여세요.

좋은 첫 단계는 *작은* 사전 학습된 체크포인트를 불러오고, 예제 정수 입력 벡터로 단일 순전파를 재현해 보는 것입니다. 예를 들어 의사 코드로는 다음과 같은 모습입니다.

```py
model = BrandNewLlamaModel.load_pretrained_checkpoint("/path/to/checkpoint/")
input_ids = [0, 4, 5, 2, 3, 7, 9]  # vector of input ids
original_output = model.generate(input_ids)
```

### 디버깅

문제가 생기면 원본 모델의 코드베이스에 따라 다음 디버깅 전략 중 하나를 골라야 합니다.


=== "sub-components"

    이 전략은 코드를 즉시 실행 모드로 쉽게 실행할 수 있는 경우처럼 원본 모델을 더 작은 하위 구성 요소로 나누는 데 의존합니다. 더 어렵지만 이 접근 방식에는 몇 가지 장점이 있습니다.

    1. 나중에 원본 모델을 자신의 구현과 비교하기가 더 쉽습니다. 각 개별 구성 요소가 Transformers 구현의 해당 구성 요소와 일치하는지 자동으로 확인할 수 있습니다. 이는 print 문을 기반으로 한 시각적 비교에 의존하는 것보다 낫습니다.
    2. 전체 모델 대신 개별 구성 요소를 이식하기가 더 쉽습니다.
    3. 모델을 더 작은 부분으로 나누면 동작 방식을 이해하기가 더 쉽습니다.
    4. 구성 요소별 테스트 덕분에 나중에 코드를 변경할 때 회귀를 막기가 더 쉽습니다.

    !!! tip

        모델을 더 작은 구성 요소로 분해하는 좋은 예는 ELECTRA [통합 검사](https://gist.github.com/LysandreJik/db4c948f6b4483960de5cbac598ad4ed)를 참고하세요.


=== "model and tokenizer"

    이 전략은 원본 코드베이스가 너무 복잡하거나, 중간 구성 요소를 컴파일 모드로만 실행할 수 있거나, 모델을 더 작은 하위 구성 요소로 분리하는 데 시간이 너무 많이 걸릴 때(어쩌면 불가능할 때) 사용할 수 있습니다.

    예를 들어 [T5](https://github.com/tensorflow/mesh/tree/master/mesh_tensorflow)의 MeshTensorFlow 구현은 너무 복잡하며, 모델을 하위 구성 요소로 분해하는 간단한 방법을 제공하지 않습니다. 이런 상황에서는 print 문을 확인하는 데 의존해야 합니다.


어떤 전략을 고르든 첫 번째 레이어들을 먼저, 마지막 레이어들을 나중에 디버깅하는 것이 좋습니다. print 문이나 하위 구성 요소 함수를 사용해 다음 레이어의 출력을 이 순서대로 가져오세요.

1. 모델에 전달된 입력 ID
2. 단어 임베딩
3. 첫 번째 트랜스포머 레이어의 입력
4. 첫 번째 트랜스포머 레이어의 출력
5. 이어지는 n-1개 트랜스포머 레이어의 출력
6. 전체 모델의 출력

입력 ID는 `input_ids = [0, 4, 4, 3, 2, 4, 1, 7, 19]` 같은 정수 배열이어야 합니다.

레이어 출력은 흔히 다차원 부동소수점 배열로 이루어집니다.

```py
[[
 [-0.1465, -0.6501,  0.1993,  ...,  0.1451,  0.3430,  0.6024],
 [-0.4417, -0.5920,  0.3450,  ..., -0.3062,  0.6182,  0.7132],
 [-0.5009, -0.7122,  0.4548,  ..., -0.3662,  0.6091,  0.7648],
 ...,
 [-0.5613, -0.6332,  0.4324,  ..., -0.3792,  0.7372,  0.9288],
 [-0.5416, -0.6345,  0.4180,  ..., -0.3564,  0.6992,  0.9191],
 [-0.5334, -0.6403,  0.4271,  ..., -0.3339,  0.6533,  0.8694]]],
```

모든 Transformers 모델 출력의 정밀도, 즉 오차 허용 범위는 *1e-3*이어야 합니다. 이는 다른 라이브러리 프레임워크를 사용해 생기는 출력 차이를 감안한 것입니다. 원본 모델의 중간 출력을 Transformers 구현과 비교해 거의 동일한지 확인하세요. 이 단계에서는 *효율적인* 디버깅 환경이 매우 중요합니다.

효율적인 디버깅 환경을 위한 몇 가지 팁은 다음과 같습니다.

- 중간 결과를 디버깅하는 방법은 원본 모델 저장소가 사용하는 머신러닝 프레임워크에 따라 다릅니다. PyTorch라면 원본 모델을 더 작은 하위 구성 요소로 분해해 중간 값을 가져오는 스크립트를 작성하세요.

- 순전파에 10초 넘게 걸리는 큰 체크포인트보다 더 작은 사전 학습된 체크포인트로 디버깅하는 것이 더 빠릅니다. 큰 체크포인트만 있다면 무작위로 초기화한 가중치로 더미 모델을 만들고, 그 가중치를 저장해 Transformers 구현과 비교하세요.

- 모델의 순전파를 호출하는 가장 쉬운 방법을 찾으세요. 이상적으로 이 함수(`predict`, `evaluate`, `forward`, `__call__` 등으로 불릴 수 있음)는 순전파를 *한 번만* 호출해야 합니다. 순전파를 여러 번 호출하는 함수는 디버깅하기가 더 어렵습니다.

- 토큰화를 순전파와 분리하세요. 순전파에서 문자열 입력이 입력 ID로 바뀌는 곳을 찾아 거기서 시작하세요. 입력 문자열 대신 입력 ID를 직접 넣으려면 작은 스크립트를 만들거나 원본 코드를 수정해야 할 수 있습니다.

- 모델이 학습 모드가 *아닌지* 확인하세요. 학습 모드에서는 모델에 있는 여러 드롭아웃 레이어 때문에 무작위 출력이 나올 수 있습니다. 드롭아웃 레이어를 사용하지 않도록 디버깅 환경의 순전파는 *결정적*이어야 합니다.

원본 체크포인트를 실행할 수 있게 되면 Transformers에 맞게 모델 코드를 조정하기 시작할 준비가 된 것입니다.

## 모델 코드 조정하기

`transformers add-new-model-like` 명령이 모델 파일과 설정 파일을 생성했을 것입니다.

- `src/transformers/models/brand_new_llama/modeling_brand_new_llama.py`
- `src/transformers/models/brand_new_llama/configuration_brand_new_llama.py`

`modeling.py` 파일에 자동으로 생성된 코드는 디코더 전용 모델이라고 답했다면 Llama와, 인코더-디코더 모델이라고 답했다면 BART와 아키텍처가 같습니다. 생성된 코드는 출발점일 뿐입니다. 새 모델에 대해 조사한 내용을 바탕으로 생성된 코드를 조정해 구체적인 변경 사항을 구현해야 합니다. 셀프 어텐션 레이어나 정규화 레이어의 순서 등을 바꿔야 할 수 있습니다.

### 모델 초기화

이 시점에서는 코드가 깔끔하거나 완전히 정확할 필요도 없습니다. 초안을 빠르게 만든 다음 반복적으로 개선하는 것이 더 효율적입니다. 가장 중요한 것은 모델을 Transformers에서 인스턴스화할 수 있다는 것입니다. 아래 명령은 설정에서 무작위 가중치로 모델을 만들어 `__init__` 메서드가 동작하는지 확인합니다.

```py
from transformers import BrandNewLlama, BrandNewLlamaConfig
model = BrandNewLlama(BrandNewLlamaConfig())
```

무작위 초기화는 `BrandNewLlamaPreTrainedModel`의 `_init_weights` 메서드에서 일어납니다. 모든 리프 모듈은 설정의 변수에 따라 초기화됩니다. 가중치나 그 `.data`에 제자리 연산을 직접 호출하지 말고 `transformers.initialization` 모듈의 헬퍼를 사용해 값을 설정하세요.

```py
from transformers import initialization as init

def _init_weights(self, module):
    """Initialize the weights"""
    if isinstance(module, nn.Linear):
        init.normal_(module.weight, mean=0.0, std=self.config.initializer_range)
        if module.bias is not None:
            init.zeros_(module.bias)
    elif isinstance(module, nn.Embedding):
        init.normal_(module.weight, mean=0.0, std=self.config.initializer_range)
        if module.padding_idx is not None:
            init.zeros_(module.weight[module.padding_idx])
    elif isinstance(module, nn.LayerNorm):
        init.zeros_(module.bias)
        init.ones_(module.weight)
```

항상 `transformers.initialization` 헬퍼를 통해 가중치를 초기화하세요. `module.bias.zero_()` 같은 제자리 연산이나 `module.weight.data`를 건드리는 모든 연산은 이미 불러온 매개변수를 표시하는 `_is_hf_initialized`를 우회합니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 체크포인트를 불러온 뒤 `_init_weights`를 실행하므로, 제자리 연산은 불러온 가중치를 아무 알림 없이 무작위 값으로 덮어씁니다. Transformers 모델에서는 [TRF012](modeling_rules.md#trf012) 규칙으로 이를 강제합니다.

!!! warning

    [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 중에 모델은 보통 `meta` 디바이스에서 초기화됩니다. 로더는 비영속 버퍼를 빈 텐서로 다시 만들기 때문에 `__init__`에서 할당한 값은 보존되지 않습니다. 불러온 뒤에 올바른 값을 갖도록 이런 버퍼를 `_init_weights`에서 초기화하세요. 예제는 BERT가 위치 ID와 토큰 유형 ID를 초기화하는 방식을 참고하세요.


모델에 맞게 조정해야 한다면 초기화 방식이 다를 수 있습니다. 자체 `reset_parameters` 메서드가 있는 서브모듈은 이를 직접 호출할 수 있습니다. 예를 들어 [`Wav2Vec2ForPreTraining`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/wav2vec2#transformers.Wav2Vec2ForPreTraining)은 마지막 두 선형 레이어의 [nn.Linear](https://pytorch.org/docs/stable/generated/torch.nn.Linear.html)를 초기화합니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)가 `_init_weights`를 실행하는 동안 `_is_hf_initialized` 플래그를 존중하도록 기반 `torch.nn.init` 함수를 패치하므로 이 호출은 안전하며, 불러온 가중치를 덮어쓰지 않습니다.

```py
def _init_weights(self, module):
    """Initialize the weights"""
    if isinstance(module, Wav2Vec2ForPreTraining):
        module.project_hid.reset_parameters()
        module.project_q.reset_parameters()
```

### 체크포인트를 Transformers로 변환하기

원본 체크포인트를 Transformers 호환 체크포인트로 변환해야 합니다.

!!! tip

    모델에 맞게 복사하고 조정하고 재사용할 기존 변환 스크립트를 찾아보세요!

    - TensorFlow에서 PyTorch로 모델을 이식한다면 BERT [변환 스크립트](https://github.com/huggingface/transformers/blob/7acfa95afb8194f8f9c1f4d2c6028224dbed35a2/src/transformers/models/bert/modeling_bert.py#L91)가 좋은 출발점이 될 수 있습니다.
    - PyTorch에서 PyTorch로 모델을 이식한다면 BART [변환 스크립트](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bart/convert_bart_original_pytorch_checkpoint_to_pytorch.py)가 좋은 출발점이 될 수 있습니다.


모델이 올바르게 변환되었는지 확인하려면 필요한 **모든** 가중치가 초기화되었는지 확인하고, 초기화에 사용되지 않은 체크포인트 가중치를 모두 출력하세요.

변환 중에 잘못된 형상에 관한 메시지나 이름 할당 문제를 만날 수 있습니다. `BrandNewLlamaConfig`의 매개변수가 잘못되었거나, 아키텍처가 잘못되었거나, 구현의 `init` 메서드에 버그가 있거나, 체크포인트 가중치 중 하나를 전치해야 하기 때문일 가능성이 가장 큽니다.

모든 체크포인트 가중치를 올바르게 불러올 때까지 [모델 코드 조정하기](#adapt-the-model-code) 절을 반복하세요. 모델에 체크포인트를 불러올 수 있게 되면 폴더에 저장하세요. 폴더에는 `model.safetensors` 파일과 `config.json` 파일이 있어야 합니다.

```py
model.save_pretrained("/path/to/converted/checkpoint/folder")
```

변환을 돕기 위해 다음 절에서는 PyTorch 모델이 레이어의 가중치와 이름을 저장하고 정의하는 방식을 간략히 설명합니다.

#### PyTorch 레이어의 가중치와 이름

레이어 이름이 정의되고 가중치가 초기화되는 방식을 이해하려면 기본적인 PyTorch 모델을 만들어 보는 것이 도움이 됩니다.

```py
from torch import nn

class SimpleModel(nn.Module):
    def __init__(self):
        super().__init__()
        self.dense = nn.Linear(10, 10)
        self.intermediate = nn.Linear(10, 10)
        self.layer_norm = nn.LayerNorm(10)
```

PyTorch 레이어 이름은 레이어의 클래스 어트리뷰트 이름(`dense`, `intermediate`, `layer_norm`)으로 정의됩니다. `SimpleModel`의 인스턴스를 만들어 모든 레이어를 무작위 가중치로 채우세요.

```py
model = SimpleModel()
print(model)
SimpleModel(
  (dense): Linear(in_features=10, out_features=10, bias=True)
  (intermediate): Linear(in_features=10, out_features=10, bias=True)
  (layer_norm): LayerNorm((10,), eps=1e-05, elementwise_affine=True)
)
```

특정 레이어의 가중치 값은 무작위로 초기화됩니다.

```py
print(model.dense.weight.data)
tensor([[-0.0818,  0.2207, -0.0749, -0.0030,  0.0045, -0.1569, -0.1598,  0.0212,
         -0.2077,  0.2157],
        [ 0.1044,  0.0201,  0.0990,  0.2482,  0.3116,  0.2509,  0.2866, -0.2190,
          0.2166, -0.0212],
        [-0.2000,  0.1107, -0.1999, -0.3119,  0.1559,  0.0993,  0.1776, -0.1950,
         -0.1023, -0.0447],
        [-0.0888, -0.1092,  0.2281,  0.0336,  0.1817, -0.0115,  0.2096,  0.1415,
         -0.1876, -0.2467],
        [ 0.2208, -0.2352, -0.1426, -0.2636, -0.2889, -0.2061, -0.2849, -0.0465,
          0.2577,  0.0402],
        [ 0.1502,  0.2465,  0.2566,  0.0693,  0.2352, -0.0530,  0.1859, -0.0604,
          0.2132,  0.1680],
        [ 0.1733, -0.2407, -0.1721,  0.1484,  0.0358, -0.0633, -0.0721, -0.0090,
          0.2707, -0.2509],
        [-0.1173,  0.1561,  0.2945,  0.0595, -0.1996,  0.2988, -0.0802,  0.0407,
          0.1829, -0.1568],
        [-0.1164, -0.2228, -0.0403,  0.0428,  0.1339,  0.0047,  0.1967,  0.2923,
          0.0333, -0.0536],
        [-0.1492, -0.1616,  0.1057,  0.1950, -0.2807, -0.2710, -0.1586,  0.0739,
          0.2220,  0.2358]]).
```

변환 스크립트에서 무작위 가중치를 원본 체크포인트에 있는 해당 레이어의 정확한 가중치로 바꾸어야 합니다.

```py
# retrieve matching layer weights with recursive algorithm
layer_name = "dense"
pretrained_weight = array_of_dense_layer

model_pointer = getattr(model, "dense")
model_pointer.weight.data = torch.from_numpy(pretrained_weight)
```

무작위로 초기화한 가중치와 해당하는 사전 학습된 체크포인트 가중치의 **형상**과 **이름**이 동일한지 확인하세요. 형상에 대한 assert 문을 추가하고 체크포인트 가중치 이름을 출력하세요.

```py
assert (
    model_pointer.weight.shape == pretrained_weight.shape
), f"Pointer shape of random weight {model_pointer.shape} and array shape of checkpoint weight {pretrained_weight.shape} mismatched"

logger.info(f"Initialize PyTorch weight {layer_name} from {pretrained_weight.name}")
```

형상이나 이름이 일치하지 않는다면 무작위로 초기화한 레이어에 잘못된 체크포인트 가중치를 할당했을 수 있습니다. 형상이 잘못된 이유는 `BrandNewLlama` 매개변수가 원본 모델의 매개변수와 정확히 일치하지 않기 때문일 수 있습니다. 하지만 PyTorch 레이어 구현에서 가중치를 먼저 전치해야 하기 때문일 수도 있습니다.

### 순전파 구현하기

모델을 올바르게 불러오면 다음으로 순전파를 구현해야 합니다. 순전파는 입력을 받아 모델 출력을 반환합니다.

```py
model = BrandNewLlamaModel.from_pretrained("/path/to/converted/checkpoint/folder")
input_ids = [0, 4, 4, 3, 2, 4, 1, 7, 19]
output = model.generate(input_ids).last_hidden_states
```

순전파가 원본 모델의 출력과 같지 않거나 오류를 반환하더라도 낙담하지 마세요. 순전파에서 오류가 발생하지 않는지 확인하세요. 차원이 잘못되었거나 잘못된 데이터 유형([torch.float32](https://pytorch.org/docs/stable/tensors.html) 대신 [torch.long](https://pytorch.org/docs/stable/generated/torch.Tensor.long.html))을 사용했기 때문인 경우가 많습니다.

출력의 정밀도는 *1e-3*이어야 합니다. 출력 형상과 출력 값이 동일한지 확인하세요. 출력이 동일하지 않은 흔한 이유는 다음과 같습니다.

- 일부 레이어가 추가되지 않았습니다(활성화 레이어 또는 잔차 연결).
- 단어 임베딩 행렬이 묶여 있지 않습니다.
- 원본 구현에 오프셋이 있어 잘못된 위치 임베딩을 사용합니다.
- 순전파 중에 드롭아웃이 적용됩니다. `model.training`이 `False`인지 확인하고 `self.training`을 [torch.nn.functional.dropout](https://pytorch.org/docs/stable/nn.functional.html?highlight=dropout#torch.nn.functional.dropout)에 전달해 이 오류를 수정하세요.

원본 모델의 순전파와 자신의 구현을 비교해 차이가 있는지 확인하세요. 이상적으로는 순전파의 두 구현에서 중간 출력을 디버깅하고 출력해, 원본 구현이 자신의 구현과 어디서 다른지 정확히 찾아내세요.

1. 두 구현에 하드코딩된 `input_ids`가 동일한지 확인합니다.
2. `input_ids`의 첫 번째 변환(보통 단어 임베딩) 출력이 동일한지 확인하고, 마지막 레이어까지 차례로 진행합니다.

두 구현 사이의 차이는 자신의 구현에 있는 버그를 가리킬 것입니다.

가장 좋은 전략 중 하나는 두 구현의 같은 위치에 print 문을 많이 추가한 다음, 중간 출력이 동일한 값을 낼 때마다 차례로 제거하는 것입니다.

두 구현이 같은 출력을 내면 출력이 *1e-3*의 정밀도 안에 있는지 확인하세요.

```py
torch.allclose(original_output, output, atol=1e-3)
```

이는 일반적으로 이 과정에서 가장 어려운 부분입니다. 여기까지 왔다면 축하합니다!

이 단계에서 막히거나 어려움을 겪고 있다면 주저하지 말고 풀 리퀘스트에서 도움을 요청하세요.

### 모델 테스트 추가하기

모델이 동작하더라도 Transformers와 호환되는지 확인하는 테스트를 추가해야 합니다. 테스트는 사용자가 특정 테스트를 보고 작업을 이해하는 데 도움이 되고, 나중에 변경 사항이 생겨도 모델이 깨지지 않게 하므로 중요합니다.

[Cookiecutter](https://cookiecutter.readthedocs.io/en/stable/)가 모델의 테스트 파일을 추가했을 것입니다. 아래 테스트 파일을 실행해 모든 공통 테스트가 통과하는지 확인하세요.

```bash
pytest tests/models/brand_new_llama/test_modeling_brand_new_llama.py
```

통합 테스트는 앞에서 Transformers에 새 모델을 구현할 때 사용한 디버깅 스크립트와 같은 목적을 수행하므로 먼저 추가해야 합니다. 이런 모델 테스트의 템플릿인 `BrandNewLlamaModelIntegrationTests`는 Cookiecutter가 추가했으며 내용을 채워야 합니다. 통과하는지 확인하려면 다음 명령을 실행하세요.


=== "macOS"

    ```bash
    RUN_SLOW=1 pytest -sv tests/models/brand_new_llama/test_modeling_brand_new_llama.py::BrandNewLlamaModelIntegrationTests
    ```

=== "Windows"

    ```bash
    SET RUN_SLOW=1 pytest -sv tests/models/brand_new_llama/test_modeling_brand_new_llama.py::BrandNewLlamaModelIntegrationTests
    ```


BrandNewLlama만의 모든 기능은 `BrandNewLlamaModelTester/BrandNewLlamaModelTest` 아래의 별도 테스트에서 테스트해야 합니다. 이 테스트는 간과되기 쉽지만 다음과 같은 이유로 매우 중요합니다.

- 모델의 새로운 기능이 어떻게 동작하는지 보여 줌으로써 과정에서 얻은 지식을 커뮤니티에 전달하는 데 도움이 됩니다
- 이후의 기여자가 이런 특별한 테스트를 실행해 모델 변경 사항을 빠르게 테스트할 수 있습니다

## 토크나이저 구현하기

!!! tip

    사용자에게 최고의 성능을 제공하려면 빠른 토크나이저([`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast))를 추가하는 것이 좋습니다. [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)를 추가하는 방법에 관해 도움이 필요하면 PR에서 [@ArthurZucker](https://github.com/ArthurZucker) 또는 [@itazap](https://github.com/itazap)을 태그하세요.


모델을 마쳤으니 이제 토크나이저에 집중할 차례입니다. 토크나이저는 Transformers의 기존 토크나이저와 동일하거나 매우 비슷해야 합니다.

원본 토크나이저 파일을 찾아 자신의 구현에 불러오세요. 원본 저장소에 문자열을 입력받아 `input_ids`를 반환하는 스크립트를 만드세요. 의사 코드는 아래 코드와 비슷한 모습이어야 합니다.

```py
input_str = "This is a long example input string containing special characters .$?-, numbers 2872 234 12 and words."
model = BrandNewLlamaModel.load_pretrained_checkpoint("/path/to/checkpoint/")
input_ids = model.tokenize(input_str)
```

올바른 토크나이저 함수를 찾기 위해 원본 저장소를 검색하거나, 원본 저장소의 복제본에 있는 기존 토크나이저가 `input_ids`만 반환하도록 수정해야 할 수 있습니다. 토크나이저의 스크립트는 다음과 비슷한 모습이어야 합니다.

```py
from transformers import BrandNewLlamaTokenizer

input_str = "This is a long example input string containing special characters .$?-, numbers 2872 234 12 and words."
tokenizer = BrandNewLlamaTokenizer.from_pretrained("/path/to/tokenizer/folder/")
input_ids = tokenizer(input_str).input_ids
```

두 구현의 `input_ids`가 같으면 토크나이저 테스트 파일을 추가하세요. 이 파일은 모델링 테스트 파일과 비슷합니다. 토크나이저 테스트 파일에는 하드코딩된 통합 테스트가 두어 개 있어야 합니다.

## 이미지 프로세서 구현하기

!!! tip

    이미지 프로세서는 이제 백엔드 기반 아키텍처를 사용합니다. 기본 백엔드는 [torchvision](https://pytorch.org/vision/stable/index.html) 라이브러리를 사용하고 GPU에서 이미지를 처리할 수 있는 [`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)입니다. PIL/NumPy 대체 백엔드([`PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend))도 제공됩니다. 두 백엔드 모두 `image_processing_backends`에서 임포트합니다. 도움이 필요하면 [@yonigozlan](https://github.com/yonigozlan)을 태그하세요.


이 예제에는 이미지 프로세서가 없지만, 모델에 이미지 입력이 필요하다면 구현해야 할 수 있습니다. 이미지 프로세서는 이미지를 모델에 적합한 형식으로 변환하는 역할을 합니다. 많은 모델이 비슷한 이미지 처리 기법을 공유하므로, 새로 구현하기 전에 Transformers 라이브러리의 기존 이미지 프로세서를 재사용할 수 있는지 확인하세요. 이미지 프로세서에도 [모듈식](modular_transformers.md)을 사용해 기존 구성 요소를 재사용할 수 있습니다.

새 이미지 프로세서를 구현해야 한다면 모델마다 프로세서 파일이 두 개 있습니다.

- `image_processing_<model>.py`: [`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)에서 상속하는 torchvision 기반의 **기본** 프로세서(`<Model>ImageProcessor`). 이전의 "빠른" 프로세서를 대체합니다.
- `image_processing_pil_<model>.py`: [`PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend)에서 상속하는 PIL/NumPy 대체 프로세서(`<Model>ImageProcessorPil`). 이전의 "느린" 프로세서를 대체합니다.

torchvision 백엔드 파일은 PIL 파일이 임포트하는 사용자 지정 kwargs 클래스도 정의합니다. 두 파일 모두 `@auto_docstring` 데코레이터를 사용하므로 클래스 독스트링을 직접 추가하지 마세요.

`tests/models/your_model_name/test_image_processing_your_model_name.py`에 이미지 프로세서 테스트를 추가하세요. 이 테스트는 다른 이미지 프로세서의 테스트와 비슷해야 하며, 이미지 프로세서가 이미지 입력을 올바르게 처리하는지 확인해야 합니다. 이미지 프로세서에 고유한 기능이나 처리 방법이 있다면 이를 위한 구체적인 테스트도 추가하세요.

## 프로세서 구현하기

모델이 텍스트와 이미지처럼 여러 모달리티를 받는다면 프로세서를 추가해야 합니다. 프로세서는 여러 모달리티를 모델에 전달하기 전에 전처리를 한곳에서 처리합니다.

프로세서는 각 유형의 입력을 올바르게 처리하기 위해 `__call__` 함수 안에서 적절한 모달리티별 프로세서를 호출해야 합니다. 예상되는 구조를 이해하려면 라이브러리의 기존 프로세서를 확인하세요. Transformers는 `__call__` 함수 시그니처에 다음 규칙을 사용합니다.

```python
def __call__(
    self,
    images: ImageInput = None,
    text: Union[TextInput, PreTokenizedInput, list[TextInput], list[PreTokenizedInput]] = None,
    audio=None,
    videos=None,
    **kwargs: Unpack[YourModelProcessorKwargs],
) -> BatchFeature:
    ...
```

`YourModelProcessorKwargs`는 일반적인 모든 처리 인수와 특정 프로세서에 필요할 수 있는 추가 인수가 있는 `TypedDict`입니다.

`tests/models/your_model_name/test_processor_your_model_name.py`에 프로세서 테스트를 추가하세요. 이 테스트는 다른 프로세서의 테스트와 비슷해야 하며, 프로세서가 여러 모달리티를 올바르게 처리하는지 확인해야 합니다.

## 통합 테스트

이제 모델과 토크나이저가 있으니 모델과 토크나이저의 종단 간 통합 테스트를 `tests/models/brand_new_llama/test_modeling_brand_new_llama.py`에 추가하세요.

테스트는 모델이 예상대로 동작한다는 것을 보여 주는 의미 있는 텍스트-텍스트 예제를 제공해야 합니다. 예를 들어 원문-번역문 쌍, 기사-요약 쌍, 질문-답 쌍을 넣을 수 있습니다.

체크포인트가 후속 작업에 대해 파인튜닝되지 않았다면 모델 테스트로 충분합니다.

마지막으로, 모델의 내부 텐서에 `.to(self.device)` 문을 추가해 테스트를 GPU에서 실행할 수 있게 하세요. GPU를 사용할 수 없다면 대신 처리해 드릴 수 있습니다.

## 문서 추가하기

모델은 사용자가 사용 방법을 알 때만 유용합니다. 그래서 문서와 독스트링을 추가하는 것이 중요합니다. Cookiecutter가 모델에 관한 정보를 채울 수 있는 템플릿 파일 `docs/source/model_doc/brand_new_llama.md`를 추가했습니다.

일반적으로 사용자가 모델을 처음 접하는 곳이 문서이므로 명확하고 간결해야 합니다. 모델을 어떻게 사용해야 하는지 보여 주는 예제를 추가하면 매우 유용한 경우가 많습니다.

`src/transformers/models/brand_new_llama/modeling_brand_new_llama.py`에 독스트링이 추가되어 있고 필요한 모든 입력과 출력이 있는지 확인하세요. 문서와 독스트링 작성에 관한 [가이드](https://github.com/huggingface/transformers/tree/main/docs#writing-documentation---specification)를 읽어 보세요.

## 리팩터링

이제 정리하고 코드 스타일이 라이브러리의 나머지 부분과 일관되는지 확인할 차례입니다. 다음 명령을 실행해 잘못된 스타일을 자동으로 수정하세요.

```bash
make style
```

코드 스타일이 품질 검사를 통과하는지 확인하려면 아래 명령을 실행하세요.

```bash
make check-repo
```

Transformers의 엄격한 설계 테스트 때문에 풀 리퀘스트에서 실패하는 다른 테스트나 검사(누락된 독스트링 또는 잘못된 이름)가 있을 수 있습니다. 막히면 이런 문제를 도와드릴 수 있습니다.

코드가 올바르게 실행되는지 확인한 뒤에는 더 읽기 쉽거나 깔끔하게 리팩터링하는 것이 좋을 수 있습니다.

## Hub에 업로드하기

모든 체크포인트를 변환해 [Hub](https://hf.co/models)에 업로드하세요. 모델에 관한 투명성과 맥락을 더 제공하려면 모델 카드를 추가하세요. 모델 카드에는 체크포인트의 구체적인 특성, 모델을 학습한 방법, 사용 방법을 보여 주는 코드 예제를 담아야 합니다.

!!! tip

    많은 경우 사용자가 실행할 수 있는 대화형 노트북을 추가하면 모델을 추론에 사용하거나 후속 작업에 맞게 파인튜닝하는 방법을 훌륭하게 보여 줄 수 있습니다. 필수는 아니지만 노트북을 제공하면 더 많은 사람이 모델을 사용하게 될 수 있습니다.


모델의 적절한 이름을 정하고 모델을 업로드하는 데 필요한 접근 권한을 얻으려면 Transformers 팀과도 상의해야 합니다.

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub) 메서드를 사용해 모델을 업로드하세요.

```py
brand_new_bert.push_to_hub("brand_new_llama")
```

Hub에 모델을 업로드하는 방법에 관한 자세한 내용은 [공유](model_sharing.md) 가이드를 참고하세요.

## 모델 병합하기

드디어 풀 리퀘스트를 병합하고 모델을 Transformers에 공식적으로 추가할 준비가 되었습니다! 모든 테스트가 통과하고 모든 의견과 피드백이 반영되었는지 확인하세요.

Transformers에 새 모델을 추가한 것을 축하합니다! 🥳

이는 매우 중요한 기여입니다. 여러분의 작업 덕분에 전 세계 개발자와 연구자가 Transformers에 더 쉽게 접근할 수 있습니다. 기여를 자랑스럽게 여기고 커뮤니티와 성과를 공유하세요!

## 참고 항목

- [모델 구조 규칙](modeling_rules.md): 모든 `modeling_*.py` 및 `configuration_*.py` 파일에 적용되는 정적 규칙입니다. PR을 열기 전에 `make typing`을 실행해 확인하세요.
- [풀 리퀘스트 검사](pr_checks.md): PR에서 실행되는 CI 검사와 이를 통과하는 방법에 관한 전체 참조입니다.
