<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 전문가 병렬 처리

[전문가 병렬 처리](https://huggingface.co/spaces/nanotron/ultrascale-playbook?section=expert_parallelism)는 [전문가 혼합(MoE) 모델](https://huggingface.co/blog/moe)을 위한 병렬 처리 전략입니다. 각 전문가의 피드포워드 레이어는 서로 다른 하드웨어 가속기에 있습니다. 라우터는 토큰을 알맞은 전문가에게 보내고 결과를 모읍니다. 각 토큰은 소수의 전문가만 활성화하므로, 이 방식은 계산 비용을 늘리지 않고 모델을 훨씬 많은 매개변수로 확장합니다.

## DistributedConfig

[`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig) 클래스와 `ep_size` 인수로 전문가 병렬 처리를 활성화합니다. MoE 모델은 `"ep_dispatch_experts"`로 전문가를 샤딩합니다. 그 구현은 토큰이 전문가에게 도달하는 방식을 정합니다. [토큰 디스패치](#token-dispatch)에서는 `ep_size`가 `tp_size`와 달라도 됩니다. `"all_reduce"`와 `"deepgemm_megamoe"` 같은 일부 EP 구현에는 전문가 그룹의 모든 랭크가 같은 토큰을 갖도록 `ep_size=tp_size`가 필요합니다.

Llama 4에는 EP 계획이 없습니다. 전문가가 라우터 점수로 이미 스케일링된 모든 토큰을 받으므로 디스패치할 것이 없습니다. 대신 텐서 병렬 처리(`tp_size`)로 샤딩하세요.

```py
import os

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer
from transformers.distributed.configuration_utils import DistributedConfig

distributed_config = DistributedConfig(
    tp_size=int(os.environ["WORLD_SIZE"]),
    ep_size=int(os.environ["WORLD_SIZE"]),
)

model = AutoModelForCausalLM.from_pretrained(
    "openai/gpt-oss-120b",
    distributed_config=distributed_config,
)
```

각 MoE 모델은 설정에 두 계획을 정의합니다. 밀집 모듈용 `base_model_tp_plan`과 전문가용 `base_model_ep_plan`입니다. 불러온 모델에서는 `model.tp_plan`과 `model.ep_plan`으로 노출됩니다. `tp_size > 1`이고 `ep_size > 1`이면 둘 다 적용됩니다. [텐서 병렬 처리](perf_infer_gpu_multi.md) 계획은 어텐션과 밀집 MLP를 샤딩하고, 전문가 병렬 처리 계획은 전문가를 샤딩합니다. 같은 모듈에는 EP 규칙이 TP 규칙보다 우선하므로 전문가 가중치는 EP 계획에 따라 한 번만 샤딩됩니다. EP 계획에서 `GroupedGemmParallel` 방식은 각 랭크가 로컬 전문가만 불러오도록 전문가 차원을 따라 전문가 가중치를 나누고, 전문가 모듈의 `"ep_dispatch_experts"` 규칙은 토큰이 전문가에게 도달하는 방식을 선택합니다.

`tp_plan`은 `tp_size > 1`일 때만, `ep_plan`은 `ep_size > 1`일 때만 적용됩니다. TP가 활성화되고 EP가 비활성화되어 있으면 전문가 규칙을 포함한 전체 TP 계획이 적용됩니다.

`"ep_dispatch_experts"`는 랭크마다 전문가를 통째로 샤딩하고(`ep_size`는 `tp_size`의 배수이면서 `fsdp_size * tp_size`를 나누어떨어지게 하는 값), `ep_implementation`에 지정된 구현을 통해 전문가에게 도달합니다. [구현 선택하기](#choosing-an-implementation)를 참고하세요.

### 구현 선택하기

`"ep_dispatch_experts"`는 전문가를 한 번 샤딩하고, `EPImplementationInterface`에 등록된 구현 중에서 토큰이 전문가에게 도달하는 방식을 고릅니다. [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)의 `ep_implementation`으로 선택합니다.

| `ep_implementation` | 장점 | 단점 |
| :--- | :--- | :--- |
| `"all_to_all"`, [토큰 디스패치](#token-dispatch) 참고 | `ep_size > tp_size`를 포함해 모든 레이아웃에서 동작합니다. 라우팅된 토큰만 이동합니다. | 레이어마다 all-to-all 집합 연산 두 번과 호스트 동기화 한 번이 필요하므로 CUDA 그래프로 캡처되지 않습니다. |
| `"all_reduce"` | 토큰이 이동하지 않고 호스트 동기화가 없으므로 디코딩이 CUDA 그래프로 캡처됩니다. | `ep_size=tp_size`가 필요합니다. 모든 랭크가 전체 배치에 대해 자신의 전문가를 실행하므로 비용이 배치에 따라 늘어납니다. |
| `"deepgemm_megamoe"` | DeepGEMM Mega MoE가 디스패치, 전문가, 결합을 커널 하나로 융합합니다. EP 그룹의 모든 레이어가 대칭 메모리 버퍼를 공유합니다. | `ep_size=tp_size`가 필요하고, SM100+에서 FP8 활성화 값과 FP4 전문가가 필요합니다. 추론 전용입니다. |
| `"auto"`, 기본값 | 추론에서 전문가 그룹의 랭크가 배치 하나를 공유하면 `"all_reduce"`를, 그렇지 않으면 `"all_to_all"`을 실행합니다. | 항상 가장 빠른 선택은 아닙니다. 작업 부하에 따라 사용자 정의 구현이 유리할 수 있습니다. [구현 추가하기](#adding-an-implementation)를 참고하세요. |

!!! note

    `ep_implementation`은 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)에 설정된 병렬 크기 안에서만 선택합니다. 예를 들어 `tp_size=1`이고 `fsdp_size=ep_size`인 경우처럼 전문가 그룹의 랭크가 서로 다른 배치를 가지면 `"all_to_all"`만 적용할 수 있습니다.


### 구현 추가하기

구현은 `EPImplementation`을 서브클래싱하고 `ep_implementation`으로 선택할 이름으로 등록합니다. 전문가 모듈마다 한 번 만들어지므로 통신 버퍼 같은 상태를 유지할 수 있습니다. 이 랭크가 가진 배치와 전역 전문가 ID를 넣어 호출하면 각 토큰에 대한 가중된 전문가 출력을 반환합니다. 구현은 가져온 행, 로컬 전문가 ID, 가중치에 대해 `experts_forward`로 이 랭크의 전문가를 실행합니다.

```py
from transformers.distributed.expert_parallel import EPImplementation, EPImplementationInterface

class MyEP(EPImplementation):
    def __call__(self, hidden_states, top_k_index, top_k_weights):
        tokens, expert_ids, weights = ...  # bring this rank's experts the rows routed to them
        expert_output = self.experts_forward(tokens, expert_ids, weights)
        return ...  # the weighted expert output for each token of the batch this rank holds

EPImplementationInterface.register("my_ep", MyEP)
distributed_config = DistributedConfig(tp_size=1, fsdp_size=8, ep_size=8, ep_implementation="my_ep")
```

!!! note

    기울기는 라우팅 가중치를 포함해 토큰을 가진 모든 랭크에 도달해야 하므로, autograd가 미분하지 않는 집합 연산은 `torch.autograd.Function`으로 감싸세요.


!!! tip

    `ep_size` 없이 `enable_expert_parallel=True`를 사용하는 것은 사용 중단되었으며 `FutureWarning`을 표시합니다. `ep_size=tp_size, tp_plan={}`처럼 전문가만 샤딩합니다.


[torchrun](https://pytorch.org/docs/stable/elastic/run.html)으로 추론 스크립트를 실행합니다. 프로세스 수는 `tp_size * fsdp_size * pp_size`와 같아야 하고, `ep_size`는 전문가 수를 나누어떨어지게 해야 합니다.

```zsh
torchrun --nproc-per-node 8 your_script.py
```

### 계획 재정의하기

미리 정의된 계획의 개별 규칙을 재정의하려면 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)에 `tp_plan={...}` 또는 `ep_plan={...}`을 전달합니다. 지정하지 않은 규칙은 유지되며 병합된 계획이 모델에 저장됩니다. 각 키는 모듈, 매개변수, 기존 계획 항목 중 하나와 일치해야 합니다. 그렇지 않으면 샤딩하기 전에 불러오기에서 `ValueError`가 발생합니다. 불러온 모델에서 본 전체 경로를 사용하세요. 인과적 언어 모델에서는 `model.layers.*`이고 베이스 모델에서는 `layers.*`입니다.

```py
distributed_config = DistributedConfig(
    tp_size=4,
    ep_size=4,
    tp_plan={"model.layers.*.self_attn.q_proj": "colwise_rep"},
    ep_plan={"model.layers.*.mlp.experts.down_proj": "grouped_gemm"},
)
```

계획을 제공해도 병렬 크기는 추론되지 않습니다. `tp_size`와 `ep_size`를 명시적으로 설정하세요.

`ep_size=tp_size`이면 기본 `"auto"` 구현은 추론에서 `"all_reduce"`를 실행하고 학습에서 토큰을 디스패치합니다. 학습에서도 마스킹하고 all-reduce하려면 `ep_implementation="all_reduce"`로 설정하세요.

```py
distributed_config = DistributedConfig(tp_size=4, ep_size=4, ep_implementation="all_reduce")
```

## 토큰 디스패치

토큰 디스패치는 `"all_to_all"` 구현으로, 각 랭크가 배치에서 자신의 부분을 학습합니다. 모든 MoE 레이어에서 랭크는 자신의 토큰을 라우팅하고, 각 (토큰, 전문가) 쌍을 all-to-all로 해당 전문가를 가진 랭크에 보내고, 받은 것에 대해 로컬 전문가를 실행하고, 두 번째 all-to-all로 결과를 돌려받아 라우팅 가중치로 결합합니다. 라우팅된 활성화 값과 전문가 출력만 이동하며, 자신이 소유하지 않은 토큰에 대해 전문가를 계산하는 랭크는 없습니다.

```py
from transformers import AutoModelForCausalLM
from transformers.distributed import DistributedConfig

distributed_config = DistributedConfig(
    tp_size=1,
    fsdp_size=8,
    ep_size=4,
)
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-30B-A3B", distributed_config=distributed_config)
```

`tp_size=1`이면 `ep_size`는 `fsdp_size`와 전문가 수를 나누어떨어지게 해야 하며, 어텐션은 `num_key_value_heads`의 제약을 받지 않습니다. 모델의 나머지 부분은 다음과 같습니다.

- 전문가 이외의 매개변수는 [FSDP2](fsdp.md)로 `fsdp`에 걸쳐 샤딩되며, FSDP2가 기울기를 축소합니다.
- 전문가는 `ep`에 걸쳐 샤딩되고, `efsdp_size = fsdp_size * tp_size // ep_size`가 1보다 크면 `efsdp`에 걸쳐 FSDP로도 샤딩됩니다. 전문가는 항상 FSDP로 감싸지므로 `fsdp_mixed_precision`과 `fsdp_cpu_offload`가 전문가에도 적용되고, [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 다른 매개변수와 마찬가지로 전문가를 모읍니다.
- 전문가 병렬 처리 그룹은 `ep_size / tp_size`개의 배치를 가지므로 전문가의 기울기는 그만큼의 배치에 대한 합입니다. `efsdp` 축소는 그룹 크기 대신 `fsdp_size`로 나누며, 이는 FSDP2가 밀집 모듈에 대해 구하는 것과 같은 배치별 평균이 됩니다.
- 모든 로컬 전문가는 레이어마다 0으로 채워진 패딩 행 하나도 처리합니다. 전문가가 토큰을 받지 못한 랭크도 역방향 all-to-all과 전문가 기울기 축소에 참여합니다.

### 크기가 결합되는 방식

- `tp_size * fsdp_size`는 프로세스 수입니다. `ep_size`는 프로세스를 추가하지 않으며, 전문가 가중치에 대해서만 같은 랭크를 다시 묶습니다.
- `ep_size`는 전문가 목록을 `ep_size`개의 블록으로 나눕니다. 각 랭크는 `num_experts / ep_size`개의 전문가를 계산하고, 연속된 `ep_size`개의 랭크가 완전한 집합 하나를 갖습니다. 이 랭크 집합이 all-to-all이 실행되는 그룹입니다.
- `efsdp_size = fsdp_size * tp_size / ep_size`는 전문가 집합의 완전한 사본이 몇 개 있는지 나타냅니다. 서로 다른 사본에서 같은 위치에 있는 랭크는 메모리를 위해 해당 전문가를 샤딩하고, FSDP가 밀집 모듈에 하는 것처럼 기울기의 평균을 냅니다.
- 랭크가 갖는 배치는 `fsdp`에만 의존합니다. 연속된 랭크는 TP 그룹을 이루고 같은 배치를 받습니다. `fsdp_size`개의 그룹은 서로 다른 배치를 받습니다.

프로세스 8개, `tp_size=2, fsdp_size=4`, 전문가 8개인 경우입니다.

```text
rank         0      1       2      3       4      5       6      7
batch       [====B0====]   [====B1====]   [====B2====]   [====B3====]     one batch per TP pair
tp           0      1       0      1       0      1       0      1

ep_size=2   E0-3   E4-7    E0-3   E4-7    E0-3   E4-7    E0-3   E4-7     group = a TP pair,   efsdp_size=4
ep_size=4   E0E1   E2E3    E4E5   E6E7    E0E1   E2E3    E4E5   E6E7     group = two pairs,   efsdp_size=2
ep_size=8   E0     E1      E2     E3      E4     E5      E6     E7       group = all ranks,   efsdp_size=1
```

그림에서 두 가지 수를 알 수 있습니다.

- EP 그룹 안에서 각 토큰은 `tp_size`번, 즉 해당 배치를 가진 쌍의 랭크마다 한 번씩 존재합니다. 이는 `ep_size`에 의존하지 않습니다.
- EP 그룹은 서로 다른 배치를 `ep_size / tp_size`개 갖습니다. 이것이 전문가의 기울기를 합산하는 개수입니다.

### 텐서 병렬 처리와 함께 사용하기

전문가가 디스패치를 사용하는 동안 밀집 모듈을 TP 계획으로 샤딩하려면 `tp_size > 1`로 설정합니다. 프로세스가 8개이면 다음과 같습니다.

```py
distributed_config = DistributedConfig(
    tp_size=2,
    fsdp_size=4,
    ep_size=4,
)
```

텐서 병렬 처리는 쌍 안에서 활성화 값을 복제하므로 각 TP 랭크 쌍은 같은 배치를 받습니다. 두 랭크가 모두 자신의 모든 토큰을 디스패치하면 전문가를 가진 랭크는 모든 토큰을 두 번 받아 두 번 계산하고 가중치 기울기가 두 배가 됩니다. 전문가는 한 랭크에 통째로 있으므로 중복을 가중치로 나눌 수 없고, 소유자는 보통 다른 랭크이므로 마스킹처럼 소유권으로 해결할 수도 없습니다. 따라서 쌍은 행을 나눕니다. 각 TP 랭크는 토큰의 서로 겹치지 않는 `1 / tp_size`를 디스패치하고, 결과는 보낸 랭크로 돌아오며, 0으로 패딩된 절반들을 쌍에서 all-reduce하면 다음 레이어가 기대하는 복제된 출력이 복원됩니다. 배치를 가진 랭크만 보낼 수 있으므로 분할은 `ep_size`가 아니라 `tp_size`를 기준으로 합니다. 전문가 그룹은 네 랭크에 걸쳐 있고 각 전문가는 `efsdp_size = 2`개의 랭크에 걸쳐 FSDP로 샤딩되며, 본체의 FSDP 그룹은 네 랭크에 걸쳐 있습니다. 어텐션 헤드가 나누어떨어져야 한다는 것 같은 모델의 일반적인 TP 제약은 밀집 모듈에 계속 적용됩니다. 단일 토큰 디코딩을 포함해 토큰 조각은 고르지 않거나 비어 있을 수 있습니다.

토큰 디스패치는 아직 파이프라인 병렬 처리와 결합할 수 없습니다. `pp_size=1`을 사용하세요(아직 테스트되지 않음).
다음 구성은 각각 GPU 8개를 사용합니다.

| 구성 | 결과 |
| :--- | :--- |
| `DistributedConfig(tp_size=4, fsdp_size=2, ep_size=4)` | 네 개로 이루어진 각 TP 그룹이 배치 하나를 공유합니다. 학습은 토큰을 디스패치하며 각 랭크가 배치의 4분의 1을 맡습니다. 추론은 `"all_reduce"`를 사용합니다. `ep_implementation="all_reduce"`로 설정하면 전체에서 이를 사용합니다. |
| `DistributedConfig(tp_size=1, fsdp_size=8, ep_size=4)` | 각 랭크에 독립적인 배치가 있는 디스패치로, 분할이 없고 전문가는 랭크 쌍에 걸쳐 FSDP로 샤딩됩니다. |
| `DistributedConfig(tp_size=2, fsdp_size=4, ep_size=4)` | 배치마다 TP 쌍이 하나 있는 디스패치로, 각 쌍이 자신의 배치를 둘로 나눕니다. 전문가 그룹마다 배치가 두 개입니다. |
| `DistributedConfig(tp_size=8, ep_size=8)` | 모든 랭크가 배치 하나를 공유합니다. 학습은 토큰을 디스패치하며 각 랭크가 배치의 8분의 1을 맡습니다. 추론은 `"all_reduce"`를 사용합니다. `ep_implementation="all_reduce"`로 설정하면 전체에서 이를 사용합니다. |

!!! warning

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 아직 토큰 디스패치를 고려하지 않습니다. 배치와 토큰을 셀 때 TP 그룹의 랭크가 배치 하나를 공유하고 `fsdp_size`개의 데이터 병렬 샤드가 있는 all-reduce 레이아웃을 가정합니다. 디스패치에 대한 Trainer 지원은 후속 작업에서 제공될 예정입니다.


## FSDP2와 결합하기

텐서 병렬 처리와 전문가 병렬 처리는 각자의 메시인 `tp`와 `ep`에 걸쳐 가중치를 샤딩하지만, 옵티마이저 상태와 규칙이 없는 모듈은 여전히 그룹의 모든 랭크에 복제되어 학습할 수 있는 모델의 크기가 제한됩니다. `fsdp_size`로 다른 메시 차원에 [FSDP2](fsdp.md)를 추가하세요. 마스킹과 all-reduce를 사용한다면 `ep_size=tp_size`를 유지하고 `ep_implementation="all_reduce"`를 전달하세요.

```py
from transformers import AutoModelForCausalLM
from transformers.distributed import DistributedConfig

distributed_config = DistributedConfig(
    tp_size=4,
    ep_size=4,  # expert parallel size, must match tp_size with masking and all-reduce
    fsdp_size=2,  # data parallel shards
    ep_implementation="all_reduce",  # "auto" would dispatch tokens in training, which the Trainer does not support yet
)
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-30B-A3B", distributed_config=distributed_config)
```

평소처럼 모델을 불러온 다음 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 학습합니다. 두 메시에 걸쳐 기울기 노름을 구하고 메시마다 자체 옵티마이저 매개변수 그룹을 둡니다. [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model)은 샤딩된 가중치를 모아 일반 체크포인트를 만듭니다. `Trainer`가 `tp_size`와 `fsdp_size`를 `ParallelismConfig`에 반영하려면 `accelerate>=1.12`가 필요합니다.

아래 표는 8xH100 GPU에서 EP만 사용한 학습과 2D EP+FSDP2를 비교합니다. 작업 부하는 시퀀스 길이 2048에서 bf16으로 Qwen3-30B-A3B를 전체 파인튜닝하는 것입니다. FSDP 샤드가 많을수록 최대 메모리가 줄고, FSDP2가 `fsdp`에 걸쳐 전문가를 all-gather하고 reduce-scatter하므로 초당 토큰 수는 다소 떨어집니다.

| 구성 | 토큰/초/GPU | 최대 메모리/GPU |
|---|---|---|
| `tp_size=8` | 3485 | 38.6 GB |
| `tp_size=4, fsdp_size=2` | 2900 | 34.2 GB |
| `tp_size=2, fsdp_size=4` | 2830 | 32.3 GB |

!!! warning

    불러올 때 샤딩한 모델은 아직 체크포인트에서 재개할 수 없으므로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 이런 모델에 `save_only_model=True`나 `save_strategy="no"`만 받습니다.


## API 레퍼런스

[`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)
