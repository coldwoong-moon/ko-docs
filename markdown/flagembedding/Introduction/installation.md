<!-- 원문: https://bge-model.com/Introduction/installation.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 설치

## pip 사용

모델을 파인튜닝할 필요가 없다면 finetune 의존성 없이 패키지를 설치할 수 있습니다.

```bash
pip install -U FlagEmbedding
```

모델을 파인튜닝하려면 finetune 의존성과 함께 패키지를 설치할 수 있습니다.

```bash
pip install -U FlagEmbedding[finetune]
```

## 소스에서 설치

저장소를 복제하고 설치합니다.

```bash
git clone https://github.com/FlagOpen/FlagEmbedding.git
cd FlagEmbedding
# If you do not need to finetune the models, you can install the package without the finetune dependency:
pip install  .
# If you want to finetune the models, install the package with the finetune dependency:
pip install  .[finetune]
```

개발용으로 편집 가능 모드로 설치하려면 다음과 같이 합니다.

```bash
# If you do not need to finetune the models, you can install the package without the finetune dependency:
pip install -e .
# If you want to finetune the models, install the package with the finetune dependency:
pip install -e .[finetune]
```

## PyTorch-CUDA

추론과 파인튜닝에 CUDA GPU를 사용하려면 CUDA를 지원하는 적절한 버전의 [PyTorch](https://pytorch.org/get-started/locally/)를 설치하세요.
