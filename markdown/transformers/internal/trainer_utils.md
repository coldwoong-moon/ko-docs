<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Trainer 유틸리티

이 페이지는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 사용하는 모든 유틸리티 함수를 나열합니다.

대부분은 라이브러리에 있는 Trainer의 코드를 살펴볼 때만 유용합니다.

## 유틸리티


### `transformers.EvalPrediction` {#transformers.EvalPrediction}

```python
class transformers.EvalPrediction(
    predictions: np.ndarray | tuple[np.ndarray],
    label_ids: np.ndarray | tuple[np.ndarray],
    inputs: np.ndarray | tuple[np.ndarray] | None = None,
    losses: np.ndarray | tuple[np.ndarray] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_utils.py#L210)

지표를 계산하는 데 사용하는 평가 출력(항상 레이블을 포함)입니다.

**매개변수:**

- **`predictions`** (`np.ndarray`):

    모델의 예측입니다.

- **`label_ids`** (`np.ndarray`):

    일치시킬 대상입니다.

- **`inputs`** (`np.ndarray`, *선택*):

    모델에 전달된 입력 데이터입니다.

- **`losses`** (`np.ndarray`, *선택*):

    평가 중에 계산한 손실 값입니다.


### `transformers.IntervalStrategy` {#transformers.IntervalStrategy}

```python
class transformers.IntervalStrategy(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_utils.py#L389)


### `transformers.enable_full_determinism` {#transformers.enable_full_determinism}

```python
transformers.enable_full_determinism(seed: int, warn_only: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_utils.py#L154)

분산 학습 중에 재현 가능한 동작을 위한 도우미 함수입니다. pytorch의 경우 https://pytorch.org/docs/stable/notes/randomness.html 을 참고하세요.


### `transformers.set_seed` {#transformers.set_seed}

```python
transformers.set_seed(seed: int, deterministic: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_utils.py#L180)

재현 가능한 동작을 위해 `random`, `numpy`, `torch`(설치된 경우)의 시드를 설정하는 도우미 함수입니다.

**매개변수:**

- **`seed`** (`int`):

    설정할 시드입니다.

- **`deterministic`** (`bool`, *선택*, 기본값 `False`):

    가능한 경우 결정적 알고리즘을 사용할지 여부입니다. 학습 속도가 느려질 수 있습니다.


### `transformers.torch_distributed_zero_first` {#transformers.torch_distributed_zero_first}

```python
transformers.torch_distributed_zero_first(local_rank: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_pt_utils.py#L310)

분산 학습의 모든 프로세스가 각 local_master가 무언가를 하는 동안 기다리게 하는 데코레이터입니다.

**매개변수:**

- **`local_rank`** (`int`):

    로컬 프로세스의 순위입니다.


## 콜백 내부


### `transformers.trainer_callback.CallbackHandler` {#transformers.trainer_callback.CallbackHandler}

```python
class transformers.trainer_callback.CallbackHandler(
    callbacks,
    model,
    processing_class,
    optimizer,
    lr_scheduler,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L429)

콜백 리스트를 순서대로 호출하는 내부 클래스입니다.


## Trainer 인수 파서


### `transformers.HfArgumentParser` {#transformers.HfArgumentParser}

```python
class transformers.HfArgumentParser(
    dataclass_types: DataClassType | Iterable[DataClassType] | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/hf_argparser.py#L111)

`argparse.ArgumentParser`의 이 서브클래스는 데이터클래스의 타입 힌트를 사용해 인수를 생성합니다.

이 클래스는 기본 argparse와 잘 어울리도록 설계되었습니다. 특히 초기화한 뒤 파서에 (데이터클래스 기반이 아닌) 인수를 더 추가할 수 있으며, 구문 분석 후 추가 네임스페이스로 결과를 돌려받습니다. 선택 사항: 하위 인수 그룹을 만들려면 데이터클래스에서 `_argument_group_name` 어트리뷰트를 사용하세요.

**매개변수:**

- **`dataclass_types`** (`DataClassType` 또는 `Iterable[DataClassType]`, *선택*):

    구문 분석한 인수로 인스턴스를 "채울" 데이터클래스 타입 또는 데이터클래스 타입의 리스트입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    일반적인 방식으로 `argparse.ArgumentParser()`에 전달됩니다.

#### `parse_args_into_dataclasses` {#transformers.HfArgumentParser.parse_args_into_dataclasses}

```python
parse_args_into_dataclasses(
    args=None,
    return_remaining_strings=False,
    look_for_args_file=True,
    args_filename=None,
    args_file_flag=None,
) -> tuple[DataClass, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/hf_argparser.py#L272)

명령줄 인수를 구문 분석해 지정한 데이터클래스 타입의 인스턴스로 만듭니다.

argparse의 `ArgumentParser.parse_known_args`에 의존합니다. docs.python.org/3/library/argparse.html#argparse.ArgumentParser.parse_args 문서를 참고하세요.

**매개변수:**

- **`args`**:

    구문 분석할 문자열 리스트입니다. 기본값은 sys.argv에서 가져옵니다(argparse.ArgumentParser와 같음).

- **`return_remaining_strings`**:

    true이면 남은 인수 문자열의 리스트도 반환합니다.

- **`look_for_args_file`**:

    true이면 이 프로세스의 진입점 스크립트와 기본 이름이 같은 ".args" 파일을 찾아, 그 내용을 명령줄 인수에 추가합니다.

- **`args_filename`**:

    None이 아니면 앞의 인수에서 지정한 ".args" 파일 대신 이 파일을 사용합니다.

- **`args_file_flag`**:

    None이 아니면 명령줄 인수에서 이 플래그로 지정한 파일을 찾습니다. 플래그는 여러 번 지정할 수 있으며 우선순위는 순서에 따라 결정됩니다(마지막 것이 우선).

**반환값:** `Tuple consisting of`

- 이니셜라이저에 전달한 것과 같은 순서의 데이터클래스 인스턴스.
- 해당하는 경우, 초기화한 뒤 파서에 추가한 (데이터클래스 기반이 아닌) 추가 인수를 위한 추가 네임스페이스.
- 남아 있을 수 있는 인수 문자열의 리스트(argparse.ArgumentParser.parse_known_args와 같음).

#### `parse_dict` {#transformers.HfArgumentParser.parse_dict}

```python
parse_dict(
    args: dict[str, Any],
    allow_extra_keys: bool = False,
) -> tuple[DataClass, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/hf_argparser.py#L358)

`argparse`를 전혀 사용하지 않는 대체 도우미 메서드로, 대신 딕셔너리를 사용해 데이터클래스 타입을 채웁니다.

**매개변수:**

- **`args`** (`dict`):

    설정 값이 담긴 딕셔너리입니다.

- **`allow_extra_keys`** (`bool`, *선택*, 기본값 `False`):

    기본값은 False입니다. False이면 딕셔너리에 구문 분석되지 않은 키가 있을 때 예외가 발생합니다.

**반환값:** `Tuple consisting of`

- 이니셜라이저에 전달한 것과 같은 순서의 데이터클래스 인스턴스.

#### `parse_json_file` {#transformers.HfArgumentParser.parse_json_file}

```python
parse_json_file(
    json_file: str | os.PathLike,
    allow_extra_keys: bool = False,
) -> tuple[DataClass, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/hf_argparser.py#L386)

`argparse`를 전혀 사용하지 않는 대체 도우미 메서드로, 대신 json 파일을 불러와 데이터클래스 타입을 채웁니다.

**매개변수:**

- **`json_file`** (`str` 또는 `os.PathLike`):

    구문 분석할 json 파일의 이름입니다.

- **`allow_extra_keys`** (`bool`, *선택*, 기본값 `False`):

    기본값은 False입니다. False이면 json 파일에 구문 분석되지 않은 키가 있을 때 예외가 발생합니다.

**반환값:** `Tuple consisting of`

- 이니셜라이저에 전달한 것과 같은 순서의 데이터클래스 인스턴스.

#### `parse_yaml_file` {#transformers.HfArgumentParser.parse_yaml_file}

```python
parse_yaml_file(
    yaml_file: str | os.PathLike,
    allow_extra_keys: bool = False,
) -> tuple[DataClass, ...]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/hf_argparser.py#L408)

`argparse`를 전혀 사용하지 않는 대체 도우미 메서드로, 대신 yaml 파일을 불러와 데이터클래스 타입을 채웁니다.

**매개변수:**

- **`yaml_file`** (`str` 또는 `os.PathLike`):

    구문 분석할 yaml 파일의 이름입니다.

- **`allow_extra_keys`** (`bool`, *선택*, 기본값 `False`):

    기본값은 False입니다. False이면 json 파일에 구문 분석되지 않은 키가 있을 때 예외가 발생합니다.

**반환값:** `Tuple consisting of`

- 이니셜라이저에 전달한 것과 같은 순서의 데이터클래스 인스턴스.


## 디버그 유틸리티


### `transformers.debug_utils.DebugUnderflowOverflow` {#transformers.debug_utils.DebugUnderflowOverflow}

```python
class transformers.debug_utils.DebugUnderflowOverflow(
    model,
    max_frames_to_save=21,
    trace_batch_nums=None,
    abort_after_batch_num=None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/debug_utils.py#L27)

이 디버그 클래스는 모델이 매우 커지거나 매우 작아지기 시작하는 지점, 더 중요하게는 가중치와 활성화 요소가 `nan` 또는 `inf`가 되는 지점을 탐지하고 이해하는 데 도움이 됩니다.

두 가지 작동 모드가 있습니다.

1. 언더플로/오버플로 탐지(기본값)
2. 탐지 없이 특정 배치의 절대 최솟값/최댓값 추적

모드 1: 언더플로/오버플로 탐지

언더플로/오버플로 탐지를 활성화하려면 모델로 객체를 초기화합니다.

```python
debug_overflow = DebugUnderflowOverflow(model)
```

그런 다음 평소처럼 학습을 실행하면, 가중치, 입력 또는 출력 요소 중 하나 이상에서 `nan` 또는 `inf`가 탐지될 때 이 모듈이 예외를 발생시키고 이 이벤트에 이르기까지의 `max_frames_to_save`개 프레임을 출력합니다. 각 프레임은 다음을 보고합니다.

1. `forward`가 실행된 클래스 이름과 정규화된 전체 모듈 이름
2. 각 모듈 가중치와 입력 및 출력의 모든 요소에 대한 절대 최솟값과 최댓값

예를 들어 다음은 fp16 혼합 정밀도로 실행한 `google/mt5-small`의 탐지 보고서 머리글과 마지막 몇 프레임입니다.

```
Detected inf/nan during batch_number=0
Last 21 forward frames:
abs min  abs max  metadata
[...]
                  encoder.block.2.layer.1.DenseReluDense.wi_0 Linear
2.17e-07 4.50e+00 weight
1.79e-06 4.65e+00 input[0]
2.68e-06 3.70e+01 output
                  encoder.block.2.layer.1.DenseReluDense.wi_1 Linear
8.08e-07 2.66e+01 weight
1.79e-06 4.65e+00 input[0]
1.27e-04 2.37e+02 output
                  encoder.block.2.layer.1.DenseReluDense.wo Linear
1.01e-06 6.44e+00 weight
0.00e+00 9.74e+03 input[0]
3.18e-04 6.27e+04 output
                  encoder.block.2.layer.1.DenseReluDense T5DenseGatedGeluDense
1.79e-06 4.65e+00 input[0]
3.18e-04 6.27e+04 output
                  encoder.block.2.layer.1.dropout Dropout
3.18e-04 6.27e+04 input[0]
0.00e+00      inf output
```

여기에서 `T5DenseGatedGeluDense.forward`가 출력 활성화를 만들었으며, 그 절대 최댓값이 약 62.7K로 fp16의 상한인 64K에 매우 가깝다는 것을 볼 수 있습니다. 다음 프레임에는 일부 요소를 0으로 만든 뒤 가중치를 재정규화하는 `Dropout`이 있는데, 이 때문에 절대 최댓값이 64K를 넘어 오버플로가 발생합니다.

보다시피 숫자가 fp16 숫자로는 매우 커지기 시작할 때 살펴봐야 하는 것은 이전 프레임입니다.

추적은 `forward`가 완료된 직후 호출되는 forward 훅에서 수행합니다.

기본적으로 마지막 21개 프레임을 출력합니다. 필요에 맞게 기본값을 바꿀 수 있습니다. 예를 들면 다음과 같습니다.

```python
debug_overflow = DebugUnderflowOverflow(model, max_frames_to_save=100)
```

이 디버깅 기능을 올바르게 설정했는지 확인하려면, 그리고 완료하는 데 몇 시간이 걸릴 수 있는 학습에 사용할 생각이라면, 먼저 다음 절에서 설명하는 대로 몇 개의 배치에 대해 일반 추적을 활성화해 실행해 보세요.

모드 2. 탐지 없이 특정 배치의 절대 최솟값/최댓값 추적

두 번째 작동 모드는 언더플로/오버플로 탐지 기능을 끈 상태의 배치별 추적입니다.

지정한 배치의 각 `forward` 호출에서 모든 구성 요소의 절대 최솟값과 최댓값을 살펴보고 싶고, 배치 1과 3에 대해서만 그렇게 하고 싶다고 가정해 보겠습니다. 그러면 이 클래스를 다음과 같이 인스턴스화합니다.

```python
debug_overflow = DebugUnderflowOverflow(model, trace_batch_nums=[1, 3])
```

그러면 배치 1과 3 전체를 위에서 설명한 것과 같은 형식으로 추적합니다. 배치 인덱스는 0부터 시작합니다.

특정 배치 번호 이후에 프로그램이 오작동하기 시작한다는 것을 알고 있을 때, 곧바로 그 부분으로 건너뛸 수 있어 유용합니다.

조기 중지:

학습을 중지할 배치 번호도 다음과 같이 지정할 수 있습니다.

```python
debug_overflow = DebugUnderflowOverflow(model, trace_batch_nums=[1, 3], abort_after_batch_num=3)
```

이 기능은 주로 추적 모드에서 유용하지만 어떤 모드에서든 사용할 수 있습니다.

**성능**:

이 모듈은 순방향 계산마다 모델의 각 가중치의 절대 `min`/``max`를 측정하므로 학습 속도가 느려집니다. 따라서 디버깅이 필요 없어지면 반드시 끄세요.

**매개변수:**

- **`model`** (`nn.Module`):

    디버깅할 모델입니다.

- **`max_frames_to_save`** (`int`, *선택*, 기본값 21):

    기록할 이전 프레임 수입니다.

- **`trace_batch_nums`** (`list[int]`, *선택*, 기본값 `[]`):

    추적할 배치 번호입니다(탐지를 끔).

- **`abort_after_batch_num`** (`int``, *선택*):

    특정 배치 번호가 끝난 뒤 중단할지 여부입니다.
