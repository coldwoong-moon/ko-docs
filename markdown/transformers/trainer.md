<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/trainer | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Trainer

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 Transformers 모델의 완전한 학습 및 평가 루프입니다. 모델과 데이터세트만 있으면 시작할 수 있습니다.

[YouTube](https://www.youtube.com/watch?v=nvBXf7s7vTI)

내부적으로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 데이터세트를 배치로 묶고, 섞고, 텐서로 패딩하는 작업을 처리합니다. 학습 루프는 순전파를 실행하고, 손실을 계산하고, 기울기를 역전파하고, 가중치를 업데이트합니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)로 학습 실행을 설정해 배치 크기와 학습 기간부터 분산 전략, 컴파일 등에 이르기까지 모든 것을 사용자 정의하세요.

## 다음 단계

- [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 대규모 언어 모델을 학습하는 방법을 소개하는 [파인튜닝](training.md) 튜토리얼부터 시작하세요.
- [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 메서드를 서브클래싱하는 예제는 [Trainer 메서드 서브클래싱](trainer_customize.md) 가이드를 확인하세요.
- 배치를 직접 구성하는 데이터 콜레이터를 만드는 방법은 [데이터 콜레이터](data_collators.md) 가이드를 참고하세요.
- 학습 이벤트에 연결하는 방법은 [콜백](trainer_callbacks.md) 가이드를 참고하세요.
