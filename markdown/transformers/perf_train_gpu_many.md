<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/perf_train_gpu_many | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 병렬 처리 방법

다중 GPU 구성은 학습 속도를 높이고, 단일 GPU에는 들어가지 않는 큰 모델을 메모리에 넣는 데 효과적입니다. 이는 작업 부하를 여러 GPU에서 병렬화하는 데 기반합니다. 병렬 처리에는 데이터 병렬 처리, 텐서 병렬 처리, 파이프라인 병렬 처리, 모델 병렬 처리 등 여러 유형이 있습니다. 각 유형은 데이터든 모델이든 작업 부하를 서로 다르게 나눕니다.

이 가이드에서는 다양한 병렬 처리 방법과 이를 결합하는 방법, 구성에 알맞은 전략을 선택하는 방법을 다룹니다. 분산 학습에 관한 자세한 내용은 [Accelerate](https://hf.co/docs/accelerate/index) 문서를 참고하세요.

대규모 언어 모델 확장에 관한 포괄적인 가이드는 대규모 학습을 위한 자세한 전략과 모범 사례를 제공하는 [Ultrascale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook)을 확인하세요.

## 확장 전략

[모델 메모리 계산기](https://huggingface.co/spaces/hf-accelerate/model-memory-usage)를 사용해 모델에 필요한 메모리를 계산하세요. 그런 다음 아래 표를 참고해 구성에 맞는 전략을 선택하세요.

| 구성 | 시나리오 | 전략 |
|---|---|---|
| 단일 노드/다중 GPU | 단일 GPU에 들어감 | DistributedDataParallel 또는 ZeRO |
| | 단일 GPU에 들어가지 않음 | PipelineParallel, ZeRO 또는 TensorParallel |
| | 모델의 가장 큰 레이어가 들어가지 않음 | TensorParallel 또는 ZeRO |
| 다중 노드/다중 GPU | 빠른 노드 간 연결(NVLink 또는 NVSwitch) | ZeRO 또는 3D 병렬 처리(PipelineParallel, TensorParallel, DataParallel) |
| | 느린 노드 간 연결 | ZeRO 또는 3D 병렬 처리(PipelineParallel, TensorParallel, DataParallel) |

## 데이터 병렬 처리

데이터 병렬 처리는 데이터를 여러 GPU에 고르게 분배합니다. 각 GPU는 모델의 사본을 갖고 자신이 맡은 데이터를 동시에 처리합니다. 마지막에 각 GPU의 결과를 동기화하고 결합합니다.

데이터 병렬 처리는 데이터를 병렬로 처리해 학습 시간을 크게 줄이며, 사용 가능한 GPU 수에 맞춰 확장할 수 있습니다. 하지만 각 GPU의 결과를 동기화하면 오버헤드가 생길 수 있습니다.

데이터 병렬 처리에는 DataParallel(DP)과 DistributedDataParallel(DDP) 두 유형이 있습니다.

### DataParallel

[DataParallel](https://pytorch.org/docs/stable/generated/torch.nn.DataParallel.html)은 여러 GPU가 있는 *단일 머신*에서의 분산 학습을 지원합니다.

1. 기본 GPU인 `GPU 0`이 데이터 배치를 읽고 미니 배치를 다른 GPU에 보냅니다.
2. 최신 모델을 `GPU 0`에서 다른 GPU로 복제합니다.
3. 각 GPU에서 `forward` 패스를 수행하고 출력을 `GPU 0`에 보내 손실을 계산합니다.
4. `backward` 패스를 위해 `GPU 0`에서 다른 GPU로 손실을 분배합니다.
5. 각 GPU의 기울기를 `GPU 0`으로 다시 보내 평균을 냅니다.

### DistributedDataParallel

[DistributedDataParallel](https://pytorch.org/docs/main/notes/ddp.html)은 여러 GPU가 있는 *여러 머신*에서의 분산 학습을 지원합니다.

1. 메인 프로세스가 기본 GPU인 `GPU 0`에서 각 GPU로 모델을 복제합니다.
2. 각 GPU가 데이터 미니 배치를 직접 처리합니다.
3. `backward` 패스 중에 모든 GPU에서 로컬 기울기의 평균을 냅니다.

DDP는 GPU 간 통신 오버헤드를 줄이고, 각 GPU를 효율적으로 활용하며, 두 대 이상의 머신으로 확장되므로 권장됩니다.

### ZeRO 데이터 병렬 처리

[Zero Redundancy Optimizer](https://www.deepspeed.ai/tutorials/zero/)는 메모리 효율이 더 높은 데이터 병렬 처리입니다. 매개변수, 기울기, 옵티마이저 상태를 데이터 병렬 프로세스에 분할해 메모리 사용량을 줄임으로써 메모리 효율을 크게 높입니다. ZeRO에는 세 단계가 있습니다.

- 1단계는 옵티마이저 상태를 분할합니다
- 2단계는 옵티마이저와 기울기 상태를 분할합니다
- 3단계는 옵티마이저, 기울기, 매개변수를 분할합니다


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/parallelism-zero.png)


## 모델 병렬 처리

모델 병렬 처리는 모델을 여러 GPU에 분산합니다. 모델을 나누는 방법은 여러 가지지만, 일반적인 방법은 모델 레이어를 GPU에 분산하는 것입니다. `forward` 패스에서는 첫 번째 GPU가 데이터 배치를 처리해 다음 GPU에 있는 다음 레이어 그룹에 전달합니다. `backward` 패스에서는 데이터를 마지막 레이어에서 첫 번째 레이어로 거꾸로 보냅니다.

모델 병렬 처리는 단일 GPU의 메모리에 들어가지 않을 만큼 큰 모델을 학습하는 데 유용한 전략입니다. 하지만 한 번에 GPU 하나만 활성화되므로 GPU 활용이 불균형합니다. GPU 간에 결과를 전달하면 통신 오버헤드도 추가되어 병목이 될 수 있습니다.

## 파이프라인 병렬 처리

파이프라인 병렬 처리는 개념적으로 모델 병렬 처리와 매우 비슷하지만, GPU의 유휴 시간을 줄이므로 더 효율적입니다. 각 GPU가 데이터 배치 처리를 끝낼 때까지 기다리는 대신, 파이프라인 병렬 처리는 데이터의 *마이크로 배치*를 만듭니다. 마이크로 배치 하나가 끝나면 바로 다음 GPU에 전달합니다. 이렇게 하면 다른 GPU가 데이터 미니 배치 처리를 완전히 끝내기를 기다리지 않고 각 GPU가 데이터의 일부를 동시에 처리할 수 있습니다.

파이프라인 병렬 처리는 모델 병렬 처리와 같은 장점이 있으면서 GPU 활용을 최적화하고 유휴 시간을 줄입니다. 하지만 모델을 [nn.Sequential](https://pytorch.org/docs/stable/generated/torch.nn.Sequential.html) 모듈의 시퀀스로 다시 작성해야 할 수 있어 더 복잡할 수 있고, 마지막 `forward` 패스도 `backward` 패스가 끝나기를 기다려야 하므로 유휴 시간을 완전히 없앨 수는 없습니다.

## 텐서 병렬 처리

텐서 병렬 처리는 큰 텐서 계산을 여러 GPU에 분산합니다. 텐서를 가로 또는 세로로 자르고 각 조각을 별도의 GPU가 처리합니다. 각 GPU는 자신의 텐서 조각에서 계산을 수행하고, 마지막에 결과를 동기화해 최종 결과를 재구성합니다.

텐서 병렬 처리는 단일 GPU의 메모리에 들어가지 않는 큰 모델을 학습하는 데 효과적입니다. 각 GPU가 자신의 텐서 조각을 병렬로 처리할 수 있어 더 빠르고 효율적이며, 다른 병렬 처리 방법과 결합할 수도 있습니다. 하지만 다른 병렬 처리 방법과 마찬가지로 GPU 간 통신 오버헤드가 추가됩니다.

추론에 사용하는 방법은 [텐서 병렬 처리](perf_infer_gpu_multi.md) 가이드를 참고하세요.

## 하이브리드 병렬 처리

병렬 처리 방법을 결합하면 메모리를 훨씬 더 절약하고 매개변수가 수십억 개인 모델을 더 효율적으로 학습할 수 있습니다.

### 데이터 병렬 처리와 파이프라인 병렬 처리

데이터 병렬 처리와 파이프라인 병렬 처리를 결합하면 데이터를 여러 GPU에 분산하고 각 데이터 미니 배치를 마이크로 배치로 나누어 파이프라인 병렬 처리를 수행합니다.

각 데이터 병렬 랭크는 GPU가 두 개가 아니라 하나만 있는 것처럼 과정을 처리하지만, GPU 0과 1은 데이터의 마이크로 배치를 GPU 2와 3으로 넘겨 유휴 시간을 줄일 수 있습니다.

이 방식은 GPU의 유휴 상태를 줄여 병렬 데이터 처리를 최적화합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/parallelism-zero-dp-pp.png)


### ZeRO 데이터 병렬 처리, 파이프라인 병렬 처리, 모델 병렬 처리(3D 병렬 처리)

데이터, 파이프라인, 모델 병렬 처리를 결합하면 메모리와 계산 효율을 최적화하는 [3D 병렬 처리](https://www.microsoft.com/en-us/research/blog/deepspeed-extreme-scale-model-training-for-everyone/)가 됩니다.

메모리 효율은 모델을 여러 GPU에 나누고 단계로도 나누어 파이프라인을 만들어 얻습니다. 이를 통해 GPU는 데이터의 마이크로 배치를 병렬로 처리하면서 모델, 옵티마이저, 활성화 값의 메모리 사용량을 줄일 수 있습니다.

계산 효율은 각 GPU가 모델, 옵티마이저, 활성화 값의 한 조각만 저장하는 ZeRO 데이터 병렬 처리로 얻습니다. 통신이 다른 파이프라인 단계와 독립적으로 또는 병렬로 이루어질 수 있으므로 데이터 병렬 노드 간의 통신 대역폭이 더 높아집니다.

이 방식은 매개변수가 수조 개인 매우 큰 모델로 확장할 수 있습니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/parallelism-deepspeed-3d.png)
