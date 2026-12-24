<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/philosophy | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 철학

Transformers는 PyTorch를 우선하는 라이브러리입니다. 논문에 충실하고, 사용하기 쉽고, 고쳐 쓰기 쉬운 모델을 제공합니다.

예제, 시각화, 연표가 있는 더 길고 심층적인 글을 [여기](https://huggingface.co/spaces/transformers-community/Transformers-tenets)에서 표준 참고 자료로 제공합니다.

!!! note

    우리의 철학은 실천을 통해 발전합니다. 다음은 현재의 안정된 원칙입니다.


## 이 라이브러리의 대상

- 모델 아키텍처를 탐구하거나 확장하는 연구자와 교육자.
- 모델을 파인튜닝하고 평가하고 서빙하는 실무자.
- 예측 가능한 API로 "그냥 동작하는" 사전 학습된 모델을 원하는 엔지니어.

## 기대할 수 있는 것

- 각 모델에는 세 가지 핵심 클래스인 [설정](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration), [모델](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model), 전처리 클래스가 필요합니다. [토크나이저](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer)는 NLP를, [이미지 프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor)는 이미지를, [비디오 프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor)는 비디오를, [특징 추출기](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor)는 오디오를, [프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors)는 멀티모달 입력을 처리합니다.

- 이 모든 클래스는 공통 메서드 `from_pretrained()`를 사용해 사전 학습된 인스턴스에서 간단하고 통일된 방식으로 초기화할 수 있습니다. 이 메서드는 [Hugging Face Hub](https://huggingface.co/models)에서 제공되거나 직접 저장한 사전 학습된 체크포인트에서 관련 클래스 인스턴스와 데이터(설정의 하이퍼파라미터, 토크나이저의 어휘, 프로세서의 매개변수, 모델의 가중치)를 (필요하면) 다운로드하고, 캐시하고, 불러옵니다.
- 이 세 가지 기본 클래스 위에 라이브러리는 두 가지 API를 제공합니다. [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 주어진 작업에서 모델을 빠르게 추론에 사용하기 위한 것이고, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 PyTorch 모델을 빠르게 학습하거나 파인튜닝하기 위한 것입니다.

## 핵심 신조

다음 신조는 시간이 지나면서 확고해졌으며, 새로운 철학 [블로그 글](https://huggingface.co/spaces/transformers-community/Transformers-tenets)에 자세히 설명되어 있습니다. 메인테이너가 PR과 기여를 검토할 때 결정을 내리는 지침이 됩니다.

> - **진실의 원천.** 구현은 공식 결과와 의도된 동작에 충실해야 합니다.
> - **모델 하나, 파일 하나.** 핵심 추론/학습 로직은 사용자가 읽는 모델 파일에서 처음부터 끝까지 볼 수 있습니다.
> - **코드가 곧 제품.** 읽기와 차이 비교에 최적화합니다. 교묘한 간접 참조보다 명시적인 이름을 선호합니다.
> - **추상화하지 말고 표준화.** 모델별 동작은 모델 안에 둡니다. 공유 인터페이스는 범용 인프라에만 사용합니다.
> - **DRY\***(사용자에게 도움이 되면 반복함). 최종 사용자용 모델링 파일은 그 자체로 완결됩니다. 인프라는 따로 분리합니다.
> - **최소한의 사용자 API.** 적은 코드 경로, 예측 가능한 kwargs, 안정적인 메서드.
> - **하위 호환성.** 공개 인터페이스가 깨져서는 안 됩니다. 오래된 Hub 아티팩트는 계속 동작해야 합니다.
> - **일관된 공개 인터페이스.** 이름, 출력, 선택적 진단을 통일하고 테스트합니다.

## 주요 클래스

- [**설정 클래스**](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration)는 모델을 만드는 데 필요한 하이퍼파라미터를 저장합니다. 레이어 수와 은닉 크기 등이 포함됩니다. 항상 직접 인스턴스화해야 하는 것은 아닙니다. 사전 학습된 모델을 수정 없이 사용하면 모델을 만들 때 설정이 자동으로 인스턴스화됩니다.
- **모델 클래스**는 적어도 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)로 감싼 PyTorch 모델([torch.nn.Module](https://pytorch.org/docs/stable/nn.html#torch.nn.Module))입니다.

- **모듈식 transformers.** 기여자는 기존 구성 요소의 재사용을 선언하는 작은 `modular_*.py` 조각을 작성합니다. 라이브러리는 이를 사용자가 읽고 디버깅하는 `modeling_*.py` 파일로 자동으로 확장합니다. 메인테이너는 조각을 검토하고 사용자는 확장된 파일을 고쳐 씁니다. 이렇게 하면 상용구 코드가 서로 어긋나지 않으면서 "모델 하나, 파일 하나"가 유지됩니다. 자세한 내용은 [기여 문서](modular_transformers.md)를 참고하세요.

- **전처리 클래스**는 원시 데이터를 모델이 받아들이는 형식으로 변환합니다. [토크나이저](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer)는 각 모델의 어휘를 저장하고, 문자열을 토큰 임베딩 인덱스의 리스트로 인코딩하고 디코딩하는 메서드를 제공합니다. [이미지 프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor)는 비전 입력을, [비디오 프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor)는 비디오 입력을, [특징 추출기](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor)는 오디오 입력을, [프로세서](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors)는 멀티모달 입력을 전처리합니다.

이 모든 클래스는 세 가지 메서드로 사전 학습된 인스턴스에서 인스턴스화하고, 로컬에 저장하고, Hub에 공유할 수 있습니다.

- `from_pretrained()`는 라이브러리 자체가 제공하거나(지원되는 모델은 [Model Hub](https://huggingface.co/models)에서 찾을 수 있음) 사용자가 로컬(또는 서버)에 저장한 사전 학습된 버전에서 모델, 설정, 전처리 클래스를 인스턴스화합니다.
- `save_pretrained()`는 모델, 설정, 전처리 클래스를 로컬에 저장해 `from_pretrained()`로 다시 불러올 수 있게 합니다.
- `push_to_hub()`는 모델, 설정, 전처리 클래스를 Hub에 공유해 누구나 쉽게 접근할 수 있게 합니다.
