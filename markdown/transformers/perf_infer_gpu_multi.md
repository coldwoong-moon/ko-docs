<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/perf_infer_gpu_multi | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 추론을 위한 텐서 병렬 처리

[텐서 병렬 처리](perf_train_gpu_many.md#tensor-parallelism)는 모델 레이어를 조각으로 나누어 여러 하드웨어 가속기가 동시에 작업하게 합니다. 이를 통해 단일 GPU의 메모리 용량을 넘는 모델을 실행하고 더 높은 처리량을 얻을 수 있습니다. GPU가 레이어마다 부분 결과를 교환하므로 노드 내부 통신이 빨라야 합니다.

모델의 설정에 `base_model_tp_plan`이 정의되어 있으면 텐서 병렬 처리를 지원합니다. 불러온 모델은 `supports_tp_plan` 프로퍼티로 확인하세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained("meta-llama/Meta-Llama-3-8B-Instruct")
print(model.supports_tp_plan)
```

이 가이드에서는 Transformers에서 텐서 병렬 처리를 활성화하는 방법과 사용할 수 있는 분할 전략을 다룹니다.

## 모델 분할하기

[`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)의 `tp_size`로 텐서 병렬 처리에 사용할 디바이스 수를 설정합니다.

- 모델에 미리 정의된 계획을 사용하려면 `DistributedConfig(tp_size=N)`으로 설정합니다.
- 수동 `tp_plan`을 정의하고 `tp_size`와 함께 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)에 전달합니다.

미리 정의된 계획을 명시적으로 요청하려면 `tp_plan="auto"`로 설정할 수도 있습니다. `tp_size`를 생략하고 `tp_plan`을 설정하면 `tp_size`는 `WORLD_SIZE`를 다른 병렬 크기로 나눈 값으로 정해집니다. `tp_plan`을 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 직접 전달하는 것은 사용 중단되었으며 v5.18에서 제거될 예정입니다.


=== "auto plan"

    ```py
    import torch
    from transformers import AutoModelForCausalLM, AutoTokenizer, DistributedConfig

    # model_id = "meta-llama/Llama-4-Scout-17B-16E-Instruct" # better to visualize all the possible strategies
    distributed_config = DistributedConfig(tp_size=4)
    model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Meta-Llama-3-8B-Instruct",
        dtype=torch.bfloat16,
        distributed_config=distributed_config,
    )
    print(model.tp_plan)

    tokenizer = AutoTokenizer.from_pretrained("meta-llama/Meta-Llama-3-8B-Instruct")
    prompt = "Can I help"
    inputs = tokenizer(prompt, return_tensors="pt").input_ids.to(model.device)

    # distributed run
    outputs = model(inputs)
    ```

    [torchrun](https://pytorch.org/docs/stable/elastic/run.html)으로 추론 스크립트를 실행합니다. GPU마다 프로세스 하나를 사용하세요.

    ```bash
    torchrun --nproc-per-node 4 demo.py
    ```

=== "manual plan"

    `tp_plan`에 각 레이어의 텐서 병렬 처리 계획을 정의하고 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 통해 전달합니다. 아래 예제는 열 분할과 행 분할을 사용합니다. 지원되는 다른 전략은 [분할 전략](#partitioning-strategies) 절을 참고하세요.

    수동으로 분할하려면 모델 아키텍처와 전략 간의 상호 작용을 깊이 이해해야 합니다. 분할을 잘못 선택하면 모델이 느려지고, 실패하거나 잘못된 결과를 만듭니다. [Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook?section=tensor_parallelism)에서 분할 전략을 자세히 설명합니다.

    키는 모듈 또는 매개변수 이름이며, `*`는 레이어 인덱스를 나타냅니다. 인식할 수 없는 전략 이름을 사용하면 지원되는 이름을 나열한 `ValueError`가 발생합니다. 아무것과도 일치하지 않은 계획 규칙과 어떤 규칙도 적용되지 않은 매개변수에 대해서는 Transformers가 경고를 기록합니다.

    ```py
    from transformers import AutoModelForCausalLM, DistributedConfig

    tp_plan = {
        "model.layers.*.self_attn.q_proj": "colwise",
        "model.layers.*.self_attn.k_proj": "colwise",
        "model.layers.*.self_attn.v_proj": "colwise",
        "model.layers.*.self_attn.o_proj": "rowwise",
        ...
    }

    distributed_config = DistributedConfig(tp_size=4, tp_plan=tp_plan)
    model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Meta-Llama-3-8B-Instruct",
        dtype="auto",
        distributed_config=distributed_config,
    )
    print(model.tp_plan)
    ```


## 분할 전략

[distributed/parallel_utils.py](https://github.com/huggingface/transformers/blob/main/src/transformers/distributed/parallel_utils.py)에 정의된 `ParallelInterface`인 `ALL_PARALLEL_STYLES`는 계획에서 사용할 수 있는 각 전략 이름을 구성된 전략 인스턴스에 매핑합니다. 모델을 샤딩하기 위해 직접 다루지는 않지만, 사용할 수 있는 이름의 기준이 되는 목록입니다. [distributed/tensor_parallel.py](https://github.com/huggingface/transformers/blob/main/src/transformers/distributed/tensor_parallel.py)는 텐서 병렬 처리 전략을 여기에 등록합니다.

```py
ALL_PARALLEL_STYLES.register("embedding_rowwise", EmbeddingParallel(shard_dim=0))
ALL_PARALLEL_STYLES.register("embedding_colwise", EmbeddingParallel(shard_dim=1))
ALL_PARALLEL_STYLES.register("colwise_gather_output", ColwiseParallel(input_layouts=Replicate(), output_layouts=Replicate()))
ALL_PARALLEL_STYLES.register("colwise_rep", ColwiseParallel(input_layouts=Replicate(), output_layouts=Replicate()))
ALL_PARALLEL_STYLES.register("colwise", ColwiseParallel(input_layouts=Replicate(), output_layouts=Shard(-1)))
ALL_PARALLEL_STYLES.register("rowwise", RowwiseParallel(input_layouts=Shard(-1), output_layouts=Replicate()))
ALL_PARALLEL_STYLES.register("rowwise_split_input", RowwiseParallel(input_layouts=Replicate(), output_layouts=Replicate()))
ALL_PARALLEL_STYLES.register("rowwise_rep", RowwiseParallel(input_layouts=Replicate(), output_layouts=Replicate()))
ALL_PARALLEL_STYLES.register("packed_colwise", PackedColwiseParallel())
ALL_PARALLEL_STYLES.register("packed_rowwise", PackedRowwiseParallel())
ALL_PARALLEL_STYLES.register("sequence_parallel", SequenceParallel(use_local_output=True))
ALL_PARALLEL_STYLES.register("replicated_with_grad_allreduce", ReplicatedWithGradAllReduce())
ALL_PARALLEL_STYLES.register("mla_kv_a_proj", MlaKvAProjParallel())
ALL_PARALLEL_STYLES.register("all_reduce", AllReduceParallel())
ALL_PARALLEL_STYLES.register("moe_tp_experts", MoeExpertsParallel())
ALL_PARALLEL_STYLES.register("local_params", LocalParamsParallel())
```

모든 텐서 병렬 처리 전략은 이 파일에 있는 `TensorParallelLayer`의 서브클래스입니다. `ep_dispatch_experts` 같은 전문가 병렬 처리 전략은 [distributed/expert_parallel.py](https://github.com/huggingface/transformers/blob/main/src/transformers/distributed/expert_parallel.py)에 있으며, 같은 훅을 갖는 `ExpertParallelLayer`를 서브클래싱하고 같은 `ALL_PARALLEL_STYLES`에 등록됩니다. 가장 자주 사용할 두 전략인 `ColwiseParallel`과 `RowwiseParallel`은 `input_layouts`와 `output_layouts` 배치를 받으며, 이 덕분에 클래스 하나로 여러 계획 이름을 처리합니다. `colwise`는 뒤따르는 `rowwise` 레이어가 사용하도록 출력을 마지막 차원에서 샤딩된 상태로 두고, `colwise_gather_output`은 출력을 all-gather해 전체 텐서로 되돌립니다.

아래 표는 각 전략을 설명합니다.

| 전략 | 설명 |
|---|---|
| `ColwiseParallel` | 선형 가중치를 출력 특성 차원(2D `nn.Linear` 가중치에서는 `Shard(0)`)에서 샤딩하고 1D 편향을 샤딩합니다. 입력을 `Replicate()`로 재분배한 다음 출력을 `output_layouts`에 배치합니다. |
| `RowwiseParallel` | 선형 가중치를 입력 특성 차원(`Shard(-1)`)에서 샤딩하고, 축소 후에 더해지는 편향은 복제합니다. 각 랭크의 순전파는 합계에서 자신의 몫을 담은 `Partial()` 출력을 만들고, `transform_output_post_forward`가 이를 `output_layouts`로 재분배합니다. `Replicate()`로 축소하면 all-reduce를, `Shard(1)`로 축소하면 reduce-scatter를 실행합니다. |
| `EmbeddingParallel` | 토큰 ID를 복제한 상태로 `nn.Embedding`을 샤딩합니다. `shard_dim=0`(`embedding_rowwise`, 일반적인 선택)은 어휘를 샤딩하고 각 랭크의 부분 조회 결과를 all-reduce해 전체 출력을 만듭니다. `shard_dim=1`(`embedding_colwise`)은 은닉 차원을 샤딩하고 각 랭크의 출력 조각을 all-gather합니다. |
| `PackedColwiseParallel` | `up_proj`와 `gate_proj`를 `gate_up_proj`로 패킹한 것처럼 융합된 가중치를 위한 `ColwiseParallel`의 변형입니다. 가중치에 패킹된 레이어 수가 두 개가 아니면 `split_factor`를 사용하세요. |
| `PackedRowwiseParallel` | 마지막 차원을 따라 패킹된 가중치를 위한 행 단위 버전입니다. 1D 매개변수를 복제합니다. |
| `SequenceParallel` | 모듈의 매개변수를 복제하고 입력을 `sequence_dim`(기본값 `1`)에서 샤딩합니다. `LayerNorm`과 `RMSNorm`처럼 토큰별로 동작하는 정규화에 사용합니다. |
| `ReplicatedWithGradAllReduce` | 매개변수를 복제하지만 기울기는 all-reduce합니다. 열 단위 레이어와 행 단위 레이어 사이에 있으면서 샤딩된 축을 따라 정규화해 각 랭크가 자신의 헤드만 보는 정규화에 필요합니다. |
| `AllReduceParallel` | 모듈의 `Partial()` 순전파 출력을 `Replicate()`로 all-reduce합니다. 계산이 부분 합으로 끝나는 모듈의 동기화 지점으로 사용하세요. |
| `MlaKvAProjParallel` | DeepSeek-V2 방식 MLA 어텐션의 `kv_a_proj_with_mqa` 출력을 나누고, `kv_b_proj`를 우회해 그대로 두면 부분 기울기만 갖게 되는 RoPE 절반의 기울기를 all-reduce합니다. 모델 설정에 `qk_rope_head_dim`이 필요합니다. |
| `MoeExpertsParallel` | 텐서 병렬 처리 MoE 전문가입니다. 순전파에서 전문가 출력을 all-reduce하고, 은닉 상태와 라우팅 가중치에 대한 역전파 all-reduce를 추가합니다. |
| `LocalParamsParallel` | 자신의 샤딩된 매개변수를 로컬 텐서로 사용해 모듈의 순전파를 실행합니다. 어텐션 싱크처럼 자체 계획 항목으로 샤딩되는 순수 `nn.Parameter`를 소유한 모듈에 사용하세요. |
| `MoEParamShard` | 주어진 배치로 MoE 전문가 가중치를 샤딩합니다. `grouped_gemm` 이름의 바탕이 되며, 이때 `shards_expert_dim=True`는 `module.num_experts`도 랭크별 전문가 수로 다시 씁니다. |

### 패킹 전략

가중치 패킹은 여러 선형 레이어를 더 큰 단일 레이어로 결합합니다. `PackedColwiseParallel`과 `PackedRowwiseParallel` 전략은 패킹된 가중치를 올바르게 샤딩합니다. 기본 `ColwiseParallel`이나 `RowwiseParallel` 전략은 패킹된 가중치를 잘못 샤딩합니다.

아래 예제는 `up_proj`와 `gate_proj`를 단일 `gate_up_proj` 모듈로 패킹하며, `gate_up_proj`를 샤딩하려면 `packed_rowwise` 전략이 필요합니다.

```python
class Llama4TextExperts(nn.Module):
    ...
    self.gate_up_proj = nn.Parameter(torch.zeros(self.num_experts, self.hidden_size, 2 * self.expert_dim))
```

`forward` 패스에서 배치 행렬 곱셈을 사용해 `gate_up_proj` 모듈의 출력을 계산합니다.

```python
def forward(self, hidden_states):
    ...
    gate_up = torch.bmm(hidden_states, self.gate_up_proj) # Compute the output of the gate_up_proj module
    gate, up = gate_up.chunk(2, dim=-1) # Split the output into gate and up
```

일반 `Shard`는 해당 차원을 연속된 블록으로 나누므로, 한 랭크가 각각의 조각이 아니라 `gate`의 끝부분과 `up`의 앞부분을 받게 됩니다. 패킹 전략은 `split_factor`(기본값 `2`)와 함께 `_StridedShard`를 사용해 분할을 교차 배치하므로, 모든 랭크가 양쪽 절반에서 서로 대응하는 조각을 받고 샤딩 후에도 `chunk`가 올바르게 맞습니다.

## 사용자 정의 분할 전략

사용자 정의 분할 전략을 만들려면 [distributed/tensor_parallel.py](https://github.com/huggingface/transformers/blob/main/src/transformers/distributed/tensor_parallel.py)의 `TensorParallelLayer`를 상속합니다. 모든 훅의 기본값은 아무 작업도 하지 않으므로 전략에 필요한 훅만 재정의하세요.

| 훅 | 목적 |
|---|---|
| `validate_param` | 가중치를 불러오기 전에 이 전략으로 샤딩할 수 없는 매개변수를 거부합니다. |
| `shard_param` | 로더가 이 랭크에 속하는 샤드를 알 수 있도록 매개변수 하나를 `DTensor` 자리 표시자로 대체합니다. |
| `transform_inputs_pre_forward` | 모듈의 입력을 순전파가 기대하는 레이아웃으로 재분배합니다. |
| `context_around_forward` | 예를 들어 로컬 텐서를 커널에 노출하기 위해 순전파를 컨텍스트 관리자로 감쌉니다. |
| `transform_output_post_forward` | 모듈의 출력을 재분배하거나 축소합니다. |
| `should_use_local_tensors` | 이 모듈의 순전파에 `DTensor`가 아닌 일반 텐서가 필요하다고 알립니다. |
| `install_forward` | `module.forward`를 완전히 대체합니다. 역전파 훅을 등록하는 `ReplicatedWithGradAllReduce`처럼 위의 훅으로 충분하지 않을 때만 재정의하세요. |

아래 예제는 `ColwiseParallel`을 간추린 버전을 단계별로 살펴봅니다.

1. `TensorParallelLayer`를 상속하고 전략이 사용할 배치를 저장합니다. 베이스 클래스에는 `__init__`이 정의되어 있지 않으므로 `super()`를 호출할 대상이 없습니다.

    ```python
    class ColwiseParallel(TensorParallelLayer):
        def __init__(self, *, input_layouts=None, output_layouts=None, use_local_output: bool = True):
            self.input_layouts = input_layouts or Replicate()
            self.output_layouts = output_layouts if output_layouts is not None else Shard(-1)
            self.use_local_output = use_local_output
    ```

2. `shard_param`을 구현해 매개변수 하나를 `DTensor` 자리 표시자로 감쌉니다. 메타 텐서에서 실행되므로 `distribute_tensor`는 메타데이터만 만들고 데이터를 옮기지 않습니다. 아직 분산할 전체 텐서가 없으므로 `src_data_rank=None`을 전달합니다.

    ```python
    def shard_param(self, module, param, mesh):
        meta = module._parameters.get(param)
        if meta is None:
            return
        # Output features live on dim 0 for a 2D weight and dim -1 for a 1D bias
        placement = Shard(1) if isinstance(module, torch.nn.Embedding) else Shard(meta.ndim - 2)
        module._parameters[param] = torch.nn.Parameter(
            distribute_tensor(meta, mesh, [placement], src_data_rank=None),
            requires_grad=meta.requires_grad,
        )
    ```

3. 입력과 출력 변환을 구현합니다. `install_forward`가 모듈의 원래 순전파 앞뒤에서 이를 호출하므로, 레이아웃 간에 텐서를 옮기기만 하면 됩니다. 열 단위 분할은 복제된 입력을 기대하고 마지막 차원에서 샤딩된 출력을 만듭니다.

    ```python
    def transform_inputs_pre_forward(self, module, args, kwargs, mesh):
        x = args[0]
        if not isinstance(x, DTensor):
            x = DTensor.from_local(x, mesh, [self.input_layouts], run_check=False)
        if x.placements != (Replicate(),):
            x = x.redistribute(placements=[Replicate()])
        return (x,) + args[1:], kwargs

    def transform_output_post_forward(self, module, output, mesh):
        if not isinstance(output, DTensor):
            output = DTensor.from_local(output, mesh, [Shard(-1)], run_check=False)
        if output.placements != (self.output_layouts,):
            output = output.redistribute(placements=[self.output_layouts])
        return output.to_local() if self.use_local_output else output
    ```

     제공되는 `ColwiseParallel`은 여기에 더해, 일반 `nn.Linear` 추론과 로컬 텐서가 필요한 양자화된 모듈에서 `DTensor` 왕복을 건너뛰는 빠른 경로를 추가합니다. 전략에 같은 처리가 필요하면 복사하기 전에 소스를 읽어 보세요.

4. `tp_plan`에서 이름으로 지정할 수 있도록 전략을 등록합니다. 등록할 때는 전략 인스턴스를 전달하므로 `__init__`에 전달한 배치가 이름과 함께 저장됩니다. 아래의 `()`에 주의하세요.

    ```python
    import torch

    from transformers import AutoModelForCausalLM, DistributedConfig
    from transformers.distributed.parallel_utils import ALL_PARALLEL_STYLES

    ALL_PARALLEL_STYLES.register("colwise_custom", ColwiseParallel())
    tp_plan = {
        "model.layers.*.self_attn.q_proj": "colwise_custom",
        ...
    }
    distributed_config = DistributedConfig(tp_size=4, tp_plan=tp_plan)
    model = AutoModelForCausalLM.from_pretrained(
        "meta-llama/Meta-Llama-3-8B-Instruct",
        dtype=torch.bfloat16,
        distributed_config=distributed_config,
    )
    ```

## 벤치마크

텐서 병렬 처리는 특히 배치 크기가 크거나 시퀀스가 길 때 추론 속도를 크게 높입니다.

이 차트는 시퀀스 길이가 512인 [Llama](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama)에서 순전파 한 번의 예상 속도 향상을 보여 줍니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/Meta-Llama-3-8B-Instruct%2C%20seqlen%20%3D%20512%2C%20python%2C%20w_%20compile.png)


## 설계 구현

Transformers는 프레임워크에 구애받지 않는 방식으로 텐서 병렬 처리를 구현합니다. [torch.distributed](https://docs.pytorch.org/tutorials/beginner/dist_overview.html)의 [DeviceMesh](https://docs.pytorch.org/tutorials/recipes/distributed_device_mesh.html)와 [DTensor](https://docs.pytorch.org/docs/stable/distributed.tensor.html)를 사용해 간단하고 확장 가능한 인터페이스를 제공합니다.

### DeviceMesh

`DeviceMesh`는 서로 통신하는 디바이스의 다차원 격자를 만듭니다. 병렬화 전략마다 필요한 통신 패턴이 다릅니다. 이러한 패턴을 처리하려면 여러 하위 메시가 있는 `DeviceMesh`를 만드세요.

```python
import torch
from torch.distributed.device_mesh import init_device_mesh

# Create a 1D mesh of 4 accelerators
device_type = torch.accelerator.current_accelerator().type
device_mesh = init_device_mesh(device_type, (4,), mesh_dim_names=["tp"])
```

대부분의 `torch.distributed` 병렬화 전략은 메시 자체나 하위 메시에 적용됩니다. 메시는 통신 패턴을 자동으로 처리합니다.

### DTensor

`DTensor`(분산 텐서)는 일반적인 텐서 연산 위에서 분산 로직을 처리합니다. 텐서 병렬 처리에서 모델 가중치는 `DTensor`로 저장되며, 이 덕분에 전략은 통신을 명시적인 집합 연산 대신 레이아웃의 변경으로 나타낼 수 있습니다.

`placements` 어트리뷰트는 텐서가 `DeviceMesh`의 디바이스에 어떻게 배치되는지 PyTorch에 알려 줍니다. 다음 값을 받습니다.

- `Shard(dimension)`은 `DTensor`를 생성할 때 사용한 `DeviceMesh`에 걸쳐 주어진 차원을 따라 해당 텐서를 나눕니다. 열 단위 분할은 가중치의 출력 특성 차원과 편향의 유일한 차원을 샤딩합니다.

    ```python
    weight = DTensor.from_local(weight, device_mesh["tp"], placements=[Shard(0)]) # Shard the output features
    bias = DTensor.from_local(bias, device_mesh["tp"], placements=[Shard(-1)]) # Shard the ONLY dimension
    ```

      행 단위 분할은 대신 입력 특성 차원을 샤딩하고 편향을 복제합니다. 편향은 모든 랭크에서 더하는 것이 아니라 축소 후에 한 번 더하기 때문입니다.

    ```python
    weight = DTensor.from_local(weight, device_mesh["tp"], placements=[Shard(-1)]) # Shard the input features
    bias = DTensor.from_local(bias, device_mesh["tp"], placements=[Replicate()]) # Replicate bias across all GPUs
    ```

- `Replicate()`는 `DTensor`를 `DeviceMesh`에 복제해 각 디바이스에 텐서의 전체 사본을 만듭니다.

- `Partial()`은 텐서를 축소 대기 중으로 표시합니다. 행 단위 레이어의 순전파 출력은 `Partial()`이며, 이를 `Replicate()`로 재분배할 때 all-reduce가 실행됩니다.

## 자료

- [Ultra-Scale Playbook](https://huggingface.co/spaces/nanotron/ultrascale-playbook?section=tensor_parallelism)의 텐서 병렬 처리 절에서 더 자세한 내용을 제공합니다.

- 전문가 혼합(MoE) 모델을 사용한다면 [전문가 병렬 처리](expert_parallelism.md) 가이드를 확인하세요. 이런 모델은 텐서 병렬 처리와 전문가 병렬 처리를 지원합니다.

- 텐서 병렬 처리를 빠르게 훑어보고 열 병렬 구성과 행 병렬 구성이 어떻게 다른지 알아보려면 [Tensor Parallelism (TP) in Transformers: 5 Minutes to Understand](https://huggingface.co/blog/qgallouedec/tp) 블로그 글을 읽어 보세요.

- 학습 환경에서 사용하는 방법은 [텐서 병렬 처리](tensor_parallelism.md) 학습 가이드를 참고하세요.
