<!-- 원문: https://www.sbert.net/docs/sentence_transformer/training/distributed.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 분산 학습

Sentence Transformers는 데이터 병렬(Data Parallel, DP)과 분산 데이터 병렬(Distributed Data Parallel, DDP)이라는 두 가지 형태의 분산 학습을 구현합니다. 이 전략들에 관한 자세한 내용은 Hugging Face의 [데이터 병렬 처리 문서](https://huggingface.co/docs/transformers/en/perf_train_gpu_many#data-parallelism)를 읽어 보세요. 주요 차이는 다음과 같습니다.

1. DDP는 통신할 데이터가 적으므로 일반적으로 DP보다 빠릅니다.
2. DP에서는 GPU 0이 대부분의 작업을 하지만, DDP에서는 작업이 모든 GPU에 더 고르게 분산됩니다.
3. DDP는 여러 머신에 걸쳐 학습할 수 있지만 DP는 단일 머신으로 제한됩니다.

요컨대 **일반적으로 DDP를 권장합니다**. 평소의 학습 스크립트를 `torchrun`이나 `accelerate`로 실행하면 DDP를 사용할 수 있습니다. 예를 들어 `train_script.py`라는 스크립트가 있다면 다음 명령으로 DDP를 사용해 실행할 수 있습니다.

=== "Via torchrun"

    - [torchrun 문서](https://pytorch.org/docs/stable/elastic/run.html)

    ```text
    torchrun --nproc_per_node=4 train_script.py
    ```

=== "Via accelerate"

    - [accelerate 문서](https://huggingface.co/docs/accelerate/en/index)

    ```text
    accelerate launch --num_processes 4 train_script.py
    ```

!!! note

    분산 학습을 수행할 때는 코드를 `main` 함수로 감싸고 `if __name__ == "__main__":`으로 호출해야 합니다. 각 프로세스가 전체 스크립트를 실행하므로 같은 코드가 여러 번 실행되지 않게 하기 위해서입니다. 방법은 다음 예와 같습니다.

    ```python
    from sentence_transformers import SentenceTransformer, SentenceTransformerTrainingArguments, SentenceTransformerTrainer
    # Other imports here

    def main():
        # Your training code here

    if __name__ == "__main__":
        main()
    ```

!!! note

    DDP 학습 중에 [평가기](../training_overview.md#evaluator)는 기존 학습 프로세스 전체에서 `encode()`와 `predict()` 호출을 실행합니다. 각 프로세스는 입력의 서로 다른 부분을 처리합니다. 프로세스 0이 예측을 원래 순서로 합치고, 전체 데이터세트에 대한 지표를 계산하고, 평가 출력을 한 번 기록합니다. 그런 다음 체크포인트 선택과 조기 종료를 위해 지표를 모든 프로세스에 브로드캐스트합니다.

    이는 트레이너를 통해 평가하는 SentenceTransformer, SparseEncoder, MultiVectorEncoder, CrossEncoder 모델에 자동으로 적용됩니다. 내부적으로 `encode()`나 `predict()`를 호출하는 `encode_query()`, `encode_document()`, `rank()`에도 적용됩니다. 이 추론 메서드 밖의 사용자 정의 평가기 코드는 프로세스 0에서 실행됩니다. 트레이너 밖에서 평가기를 직접 호출하면 평소의 단일 프로세스 동작을 유지합니다.

    `device`나 `pool`을 명시하면 평소 동작을 유지합니다. 입력이나 인수를 프로세스 사이에서 직렬화할 수 없는 호출은 프로세스 0에서 실행됩니다. 예측은 CPU 메모리를 통해 모으므로, 속도 향상은 추론 비용과 통신 오버헤드에 따라 달라집니다. 이 기능이 FSDP나 DeepSpeed에 대한 평가기 지원을 추가하는 것은 아닙니다.

## 비교

다음 표는 특정 하드웨어 구성에서 DP 및 병렬화 없음에 대비한 DDP의 속도 향상을 보여 줍니다.

- 하드웨어: `p3.8xlarge` AWS 인스턴스, 즉 4x V100 GPU
- 학습하는 모델: [microsoft/mpnet-base](https://huggingface.co/microsoft/mpnet-base)(매개변수 133M)
- 최대 시퀀스 길이: 384([sentence-transformers/all-mpnet-base-v2](https://huggingface.co/sentence-transformers/all-mpnet-base-v2)를 따름)
- 학습 데이터세트: MultiNLI, SNLI, STSB(참고: 텍스트가 짧음)
- 손실: MultiNLI와 SNLI에는 [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss), STSB에는 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)
- 디바이스당 배치 크기: 32

| 전략 | 실행 방법 | 초당 샘플 수 |
| --- | --- | --- |
| 병렬화 없음 | `CUDA_VISIBLE_DEVICES=0 python train_script.py` | 2724 |
| 데이터 병렬(DP) | `python train_script.py`(`python`으로 스크립트를 실행하면 기본적으로 DP를 사용함) | 3675(1.349배 속도 향상) |
| **분산 데이터 병렬(DDP)** | `torchrun --nproc_per_node=4 train_script.py` 또는 `accelerate launch --num_processes 4 train_script.py` | **6980(2.562배 속도 향상)** |

## FSDP

완전 샤드 데이터 병렬(Fully Sharded Data Parallelism, FSDP)은 Sentence Transformers가 완전히 지원하지 않는 또 다른 분산 학습 전략입니다. DDP의 고급 버전으로 매우 큰 모델에 특히 유용합니다. 앞의 비교에서 FSDP는 초당 5782개 샘플(2.122배 속도 향상)에 도달하며, 즉 **DDP보다 나쁩니다**. FSDP는 매우 큰 모델에서만 의미가 있습니다. Sentence Transformers에 FSDP를 사용하려면 다음 제한 사항을 알아 두어야 합니다.

- FSDP에서는 `evaluator` 기능을 사용할 수 없습니다.
- `trainer.accelerator.state.fsdp_plugin.set_state_dict_type("FULL_STATE_DICT")`를 호출한 다음 `trainer.save_model("output")`으로 학습된 모델을 저장해야 합니다.
- `SentenceTransformerTrainingArguments`에 `fsdp=["full_shard", "auto_wrap"]`과 `fsdp_config={"transformer_layer_cls_to_wrap": "BertLayer"}`를 사용해야 합니다. 여기서 `BertLayer`는 인코더에서 멀티헤드 어텐션과 피드포워드 레이어가 들어 있는 반복 레이어이므로, 예를 들어 `BertLayer`나 `MPNetLayer`입니다.

자세한 내용은 Accelerate의 [FSDP 문서](https://huggingface.co/docs/accelerate/en/usage_guides/fsdp)를 읽어 보세요.
