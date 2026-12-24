<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 데이터셋 사용 방법

## 데이터셋을 만드는 방법

데이터셋은 견고한 프롬프트, 평가, 파인튜닝 등을 구축하기 위한 중요한 자산입니다. Phoenix에서는 직접, 프로그램으로, 또는 파일에서 데이터셋을 만들 수 있습니다.

- **[CSV로 데이터셋 만들기](how-to-datasets/creating-datasets.md#from-csv)**

    CSV 데이터셋 가져오기

- **[JSONL로 데이터셋 만들기](how-to-datasets/creating-datasets.md)**

    JSONL 데이터셋 가져오기

- **[Pandas로 데이터셋 만들기](how-to-datasets/creating-datasets.md#from-pandas)**

    Pandas 데이터프레임 가져오기

- **[스팬으로 데이터셋 만들기](how-to-datasets/creating-datasets.md#from-spans)**

    스팬에서 데이터셋을 만듭니다

- **[합성 데이터로 데이터셋 만들기](how-to-datasets/creating-datasets.md#synthetic-data)**

    합성 데이터셋을 생성합니다

## 데이터셋 내보내기

오프라인 분석, 평가, 파인튜닝을 위해 데이터셋을 내보냅니다.

* [CSV로 내보내기](how-to-datasets/exporting-datasets.md#exporting-to-csv): 다른 곳에서 사용할 데이터셋을 빠르게 내려받는 방법

* [OpenAI Ft로 내보내기](how-to-datasets/exporting-datasets.md#exporting-for-fine-tuning): 정확도와 비용을 개선하기 위해 LLM을 파인튜닝하고 싶나요? 파인튜닝용 LLM 예제를 내보내세요.

* [OpenAI Evals로 내보내기](how-to-datasets/exporting-datasets.md#exporting-openai-evals): OpenAI evals로 LLM을 벤치마킹하는 데 쓸 좋은 예제가 있나요? OpenAI evals 형식으로 내보내세요.

## 다음 단계

- [데이터셋 만들기](how-to-datasets/creating-datasets.md): 파일, 코드, 스팬에서 데이터셋을 만듭니다.
- [데이터셋](concepts-datasets.md): 데이터셋에 담기는 내용과 데이터셋의 종류입니다.
