<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콜백

콜백은 PyTorch [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 학습 루프의 동작을 사용자 정의할 수 있는 객체로, 학습 루프 상태를 살펴보고(진행 상황 보고, TensorBoard나 다른 ML 플랫폼에 로깅 등) 결정을 내릴 수 있습니다(조기 종료 등).

콜백은 "읽기 전용" 코드 조각으로, 반환하는 [`TrainerControl`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerControl) 객체를 제외하면 학습 루프의 어떤 것도 변경할 수 없습니다. 학습 루프를 변경해야 하는 사용자 정의의 경우 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 서브클래싱하고 필요한 메서드를 재정의해야 합니다(예제는 [trainer](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer) 참고).

기본적으로 `TrainingArguments.report_to`는 `"none"`으로 설정됩니다.

콜백을 구현하는 주요 클래스는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다. 이 클래스는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 인스턴스화하는 데 사용한 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 받고, [`TrainerState`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerState)를 통해 해당 Trainer의 내부 상태에 접근할 수 있으며, [`TrainerControl`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerControl)을 통해 학습 루프에 몇 가지 동작을 수행할 수 있습니다.

## 사용할 수 있는 콜백

다음은 라이브러리에서 사용할 수 있는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)의 목록입니다.


### `transformers.integrations.CometCallback` {#transformers.integrations.CometCallback}

```python
class transformers.integrations.CometCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1133)

로그를 [Comet ML](https://www.comet.com/site/)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

#### `setup` {#transformers.integrations.CometCallback.setup}

```python
setup(args, state, model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1147)

선택적 Comet 통합을 설정합니다.

환경:

- **COMET_MODE** (`str`, *선택*, 기본값 `get_or_create`):
      새 Comet 실험을 생성해 로깅할지, 기존 실험에 추가할지 제어합니다.
      다음 값을 받습니다.
    * `get_or_create`: `COMET_EXPERIMENT_KEY`가 설정되어 있는지, 그리고 해당 키의 실험이
        이미 존재하는지에 따라 자동으로 결정합니다.
    * `create`: 항상 새 Comet 실험을 생성합니다.
    * `get`: 항상 기존 Comet 실험에 추가하려고 시도합니다.
        `COMET_EXPERIMENT_KEY`가 설정되어 있어야 합니다.
- **COMET_START_ONLINE** (`bool`, *선택*):
      온라인 실험을 생성할지, 오프라인 실험을 생성할지 여부입니다.
- **COMET_PROJECT_NAME** (`str`, *선택*):
      실험의 Comet 프로젝트 이름입니다.
- **COMET_LOG_ASSETS** (`str`, *선택*, 기본값 `TRUE`):
      학습 에셋(체크포인트 등)을 Comet에 로깅할지 여부입니다. `TRUE` 또는
      `FALSE`일 수 있습니다.

환경에서 설정할 수 있는 여러 항목은 [여기](https://www.comet.com/docs/v2/guides/experiment-management/configure-sdk/#explore-comet-configuration-options)를 참고하세요.


### `transformers.DefaultFlowCallback` {#transformers.DefaultFlowCallback}

```python
class transformers.DefaultFlowCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L563)

로그, 평가, 체크포인트에 대한 학습 루프의 기본 흐름을 처리하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.


### `transformers.PrinterCallback` {#transformers.PrinterCallback}

```python
class transformers.PrinterCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L698)

로그를 출력하기만 하는 단순한 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.


### `transformers.ProgressCallback` {#transformers.ProgressCallback}

```python
class transformers.ProgressCallback(max_str_len: int = 100)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L624)

학습 또는 평가의 진행률을 표시하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다. `max_str_len`을 수정해 로깅할 때 문자열을 잘라내는 길이를 제어할 수 있습니다.


### `transformers.EarlyStoppingCallback` {#transformers.EarlyStoppingCallback}

```python
class transformers.EarlyStoppingCallback(
    early_stopping_patience: int = 1,
    early_stopping_threshold: float | None = 0.0,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L711)

조기 종료를 처리하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

**매개변수:**

- **`early_stopping_patience`** (`int`):

    `metric_for_best_model`과 함께 사용하면 지정한 지표가 `early_stopping_patience`번의 평가 호출 동안 나빠질 때 학습을 중지합니다.

- **`early_stopping_threshold`** (`float`, *선택*):

    TrainingArguments의 `metric_for_best_model` 및 `early_stopping_patience`와 함께 사용해, 조기 종료 조건을 충족하려면 지정한 지표가 얼마나 개선되어야 하는지 나타냅니다. `

이 콜백은 [`TrainerState`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerState)에 best_metric을 설정하기 위해 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 인수 *load_best_model_at_end* 기능에 의존합니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 인수 *save_steps*가 *eval_steps*와 다르면 다음 저장 스텝까지 조기 종료가 발생하지 않습니다.


### `transformers.integrations.TensorBoardCallback` {#transformers.integrations.TensorBoardCallback}

```python
class transformers.integrations.TensorBoardCallback(tb_writer=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L577)

로그를 [TensorBoard](https://www.tensorflow.org/tensorboard)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

**매개변수:**

- **`tb_writer`** (`SummaryWriter`, *선택*):

    사용할 writer입니다. 설정하지 않으면 새로 인스턴스화합니다.

환경:

- **TENSORBOARD_LOGGING_DIR** (`str`, *선택*, 기본값 `None`):
      결과를 로깅할 로깅 디렉터리입니다. 기본값은 os.path.join(args.output_dir, default_logdir())입니다.


### `transformers.integrations.TrackioCallback` {#transformers.integrations.TrackioCallback}

```python
class transformers.integrations.TrackioCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L935)

지표를 Trackio에 로깅하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

#### `setup` {#transformers.integrations.TrackioCallback.setup}

```python
setup(args, state, model, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L969)

선택적 Trackio 통합을 설정합니다.

설정을 사용자 정의하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `project`, `trackio_space_id`, `trackio_bucket_id`, `trackio_static_space_id`, `hub_private_repo`를 설정할 수도 있습니다.


### `transformers.integrations.WandbCallback` {#transformers.integrations.WandbCallback}

```python
class transformers.integrations.WandbCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L695)

지표, 미디어, 모델 체크포인트를 [Weight and Biases](https://www.wandb.com/)에 로깅하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

#### `setup` {#transformers.integrations.WandbCallback.setup}

```python
setup(args, state, model, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L711)

선택적 Weights & Biases(*wandb*) 통합을 설정합니다.

필요하면 이 메서드를 서브클래싱하고 재정의해 설정을 사용자 정의할 수 있습니다. 자세한 내용은 [여기](https://docs.wandb.ai/guides/integrations/huggingface)를 확인하세요. 다음 환경 변수를 재정의할 수도 있습니다.

환경:

- **WANDB_LOG_MODEL** (`str`, *선택*, 기본값 `"false"`):
      학습 중에 모델과 체크포인트를 로깅할지 여부입니다. `"end"`, `"checkpoint"` 또는 `"false"`일 수 있습니다.
      `"end"`로 설정하면 학습이 끝날 때 모델을 업로드합니다. `"checkpoint"`로 설정하면 `args.save_steps`마다
      체크포인트를 업로드합니다. `"false"`로 설정하면 모델을 업로드하지 않습니다. 최고 모델을 업로드하려면
      [`load_best_model_at_end`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.load_best_model_at_end)와 함께 사용하세요.
- **WANDB_WATCH** (`str`, *선택*, 기본값 `"false"`):
      `"gradients"`, `"all"`, `"parameters"` 또는 `"false"`일 수 있습니다. 그래디언트와 매개변수를 로깅하려면
      `"all"`로 설정하세요.
- **WANDB_PROJECT** (`str`, *선택*, 기본값 `"huggingface"`):
      결과를 다른 프로젝트에 저장하려면 사용자 정의 문자열로 설정하세요.


### `transformers.integrations.MLflowCallback` {#transformers.integrations.MLflowCallback}

```python
class transformers.integrations.MLflowCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1286)

로그를 [MLflow](https://www.mlflow.org/)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다. 환경 변수 `DISABLE_MLFLOW_INTEGRATION = TRUE`를 설정해 비활성화할 수 있습니다.

#### `setup` {#transformers.integrations.MLflowCallback.setup}

```python
setup(args, state, model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1305)

선택적 MLflow 통합을 설정합니다.

환경:

- **HF_MLFLOW_LOG_ARTIFACTS** (`str`, *선택*):
      아티팩트를 로깅하는 데 MLflow의 `.log_artifact()` 기능을 사용할지 여부입니다. s3나 GCS 같은 원격 서버에
      로깅할 때만 의미가 있습니다. `True` 또는 *1*로 설정하면 저장할 때마다 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `output_dir`에
      저장된 각 체크포인트를 로컬 또는 원격 아티팩트 저장소로 복사합니다. 원격 저장소 없이 사용하면 파일을 아티팩트
      위치로 복사하기만 합니다.
- **MLFLOW_TRACKING_URI** (`str`, *선택*):
      실행을 특정 경로 또는 원격 서버에 저장할지 여부입니다. 기본적으로 설정되어 있지 않으며, 이 경우 추적 URI 설정을
      완전히 건너뜁니다.
- **MLFLOW_EXPERIMENT_NAME** (`str`, *선택*, 기본값 `None`):
      실행을 시작할 MLflow experiment_name을 사용할지 여부입니다. 기본값은 `None`이며 MLflow의 `Default` 실험을
      가리킵니다. 그렇지 않으면 활성화할 실험의 이름이며 대소문자를 구분합니다. 이 이름의 실험이 존재하지 않으면
      이 이름으로 새 실험을 생성합니다.
- **MLFLOW_TAGS** (`str`, *선택*):
      MLflow 실행에 태그로 추가할 키/값 쌍 딕셔너리의 문자열 덤프입니다. 예:
      `os.environ['MLFLOW_TAGS']='{"release.candidate": "RC1", "release.version": "2.2.0"}'`.
- **MLFLOW_NESTED_RUN** (`str`, *선택*):
      MLflow 중첩 실행을 사용할지 여부입니다. `True` 또는 *1*로 설정하면 현재 실행 안에 중첩 실행을 생성합니다.
- **MLFLOW_RUN_ID** (`str`, *선택*):
      기존 실행에 다시 연결할 수 있게 하며, 체크포인트에서 학습을 재개할 때 유용합니다. `MLFLOW_RUN_ID` 환경 변수가
      설정되어 있으면 `start_run`은 지정한 실행 ID의 실행을 재개하려고 시도하고 다른 매개변수는 무시합니다.
- **MLFLOW_FLATTEN_PARAMS** (`str`, *선택*, 기본값 `False`):
      로깅하기 전에 매개변수 딕셔너리를 평탄화할지 여부입니다.
- **MLFLOW_MAX_LOG_PARAMS** (`int`, *선택*):
      실행에서 로깅할 매개변수의 최대 수를 설정합니다.


### `transformers.integrations.AzureMLCallback` {#transformers.integrations.AzureMLCallback}

```python
class transformers.integrations.AzureMLCallback(azureml_run=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1263)

로그를 [AzureML](https://pypi.org/project/azureml-sdk/)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.


### `transformers.integrations.CodeCarbonCallback` {#transformers.integrations.CodeCarbonCallback}

```python
class transformers.integrations.CodeCarbonCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1809)

학습의 CO2 배출량을 추적하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.


### `transformers.integrations.ClearMLCallback` {#transformers.integrations.ClearMLCallback}

```python
class transformers.integrations.ClearMLCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1843)

로그를 [ClearML](https://clear.ml/)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

환경:

- **CLEARML_PROJECT** (`str`, *선택*, 기본값 `HuggingFace Transformers`):
      ClearML 프로젝트 이름입니다.
- **CLEARML_TASK** (`str`, *선택*, 기본값 `Trainer`):
      ClearML 작업 이름입니다.
- **CLEARML_LOG_MODEL** (`bool`, *선택*, 기본값 `False`):
      학습 중에 모델을 아티팩트로 로깅할지 여부입니다.


### `transformers.integrations.DagsHubCallback` {#transformers.integrations.DagsHubCallback}

```python
class transformers.integrations.DagsHubCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1467)

[DagsHub](https://dagshub.com/)에 로깅하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다. [`MLflowCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.integrations.MLflowCallback)을 확장합니다.

#### `setup` {#transformers.integrations.DagsHubCallback.setup}

```python
setup(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L1481)

DagsHub의 로깅 통합을 설정합니다.

환경:

- **HF_DAGSHUB_LOG_ARTIFACTS** (`str`, *선택*):
          실험의 데이터와 모델 아티팩트를 저장할지 여부입니다. 기본값은 `False`입니다.


### `transformers.integrations.FlyteCallback` {#transformers.integrations.FlyteCallback}

```python
class transformers.integrations.FlyteCallback(
    save_log_history: bool = True,
    sync_checkpoints: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2094)

로그를 [Flyte](https://flyte.org/)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다. 참고: 이 콜백은 Flyte 작업 안에서만 작동합니다.

**매개변수:**

- **`save_log_history`** (`bool`, *선택*, 기본값 `True`):

    True로 설정하면 학습 로그를 Flyte Deck으로 저장합니다.

- **`sync_checkpoints`** (`bool`, *선택*, 기본값 `True`):

    True로 설정하면 체크포인트를 Flyte와 동기화하며, 중단된 경우 학습을 재개하는 데 사용할 수 있습니다.

**예제:**

```python
# Note: This example skips over some setup steps for brevity.
from flytekit import current_context, task

@task
def train_hf_transformer():
    cp = current_context().checkpoint
    trainer = Trainer(..., callbacks=[FlyteCallback()])
    output = trainer.train(resume_from_checkpoint=cp.restore())
```


### `transformers.integrations.KubeflowCallback` {#transformers.integrations.KubeflowCallback}

```python
class transformers.integrations.KubeflowCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2436)

학습 진행률을 [Kubeflow Trainer](https://github.com/kubeflow/trainer)에 보고하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

이 콜백은 `TrainJobRuntimeStatus` 기능 게이트를 활성화한 Kubeflow TrainJob 안에서 학습할 때 자동으로 등록됩니다. Kubeflow 컨트롤러가 필요한 환경 변수를 학습 파드에 주입합니다.

**환경 변수(컨트롤러가 주입):**

- `KUBEFLOW_TRAINER_SERVER_URL`: 상태 업데이트용 HTTPS 엔드포인트
- `KUBEFLOW_TRAINER_SERVER_CA_CERT`: TLS 검증용 CA 인증서의 경로
- `KUBEFLOW_TRAINER_SERVER_TOKEN`: 인증용 서비스 계정 토큰의 경로

**보고되는 정보:**

- 진행률(0-100%)
- 예상 남은 시간(초)
- 학습 지표(loss, learning_rate 등)

**기능:**

- 컨트롤러에 과부하를 주지 않도록 자동 스로틀링(5초마다 최대 1회 업데이트)
- 파일 I/O를 최소화하기 위한 토큰 캐싱(5분)
- 분산 학습에서는 랭크 0만 진행률을 보고
- 조용한 실패 - 네트워크 문제가 학습을 중단시키지 않음

환경 변수 `DISABLE_KUBEFLOW_INTEGRATION=TRUE`를 설정해 비활성화할 수 있습니다.


### `transformers.integrations.DVCLiveCallback` {#transformers.integrations.DVCLiveCallback}

```python
class transformers.integrations.DVCLiveCallback(
    live: Any | None = None,
    log_model: Literal['all'] | bool | None = None,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2157)

로그를 [DVCLive](https://www.dvc.org/doc/dvclive)에 보내는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

통합을 설정하려면 `setup`에 있는 아래 환경 변수를 사용하세요. 이러한 환경 변수 이상으로 이 콜백을 사용자 정의하려면 [여기](https://dvc.org/doc/dvclive/ml-frameworks/huggingface)를 참고하세요.

**매개변수:**

- **`live`** (`dvclive.Live`, *선택*, 기본값 `None`):

    선택적 Live 인스턴스입니다. None이면 **kwargs를 사용해 새 인스턴스를 생성합니다.

- **`log_model`** (Union[Literal["all"], bool], *선택*, 기본값 `None`):

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 생성한 체크포인트를 로깅하는 데 `dvclive.Live.log_artifact()`를 사용할지 여부입니다. `True`로 설정하면 학습이 끝날 때 최종 체크포인트를 로깅합니다. `"all"`로 설정하면 체크포인트마다 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `output_dir` 전체를 로깅합니다.

#### `setup` {#transformers.integrations.DVCLiveCallback.setup}

```python
setup(args, state, model)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2198)

선택적 DVCLive 통합을 설정합니다. 아래 환경 변수 이상으로 이 콜백을 사용자 정의하려면 [여기](https://dvc.org/doc/dvclive/ml-frameworks/huggingface)를 참고하세요.

환경:

- **HF_DVCLIVE_LOG_MODEL** (`str`, *선택*):
      [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 생성한 체크포인트를 로깅하는 데 `dvclive.Live.log_artifact()`를 사용할지 여부입니다. `True` 또는
      *1*로 설정하면 학습이 끝날 때 최종 체크포인트를 로깅합니다. `all`로 설정하면 체크포인트마다
      [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `output_dir` 전체를 로깅합니다.


### `transformers.integrations.SwanLabCallback` {#transformers.integrations.SwanLabCallback}

```python
class transformers.integrations.SwanLabCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2262)

지표, 미디어, 모델 체크포인트를 [SwanLab](https://swanlab.cn/)에 로깅하는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)입니다.

#### `setup` {#transformers.integrations.SwanLabCallback.setup}

```python
setup(args, state, model, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/integrations/integration_utils.py#L2276)

선택적 SwanLab(*swanlab*) 통합을 설정합니다.

필요하면 이 메서드를 서브클래싱하고 재정의해 설정을 사용자 정의할 수 있습니다. 자세한 내용은 [여기](https://docs.swanlab.cn/guide_cloud/integration/integration-huggingface-transformers.html)를 확인하세요.

다음 환경 변수를 재정의할 수도 있습니다. 환경 변수에 대한 자세한 내용은 [여기](https://docs.swanlab.cn/en/api/environment-variable.html#environment-variables)를 확인하세요.

환경:

- **SWANLAB_API_KEY** (`str`, *선택*, 기본값 `None`):
      클라우드 API 키입니다. 로그인할 때 이 환경 변수를 먼저 확인합니다. 존재하지 않으면 시스템은 사용자가 이미
      로그인했는지 확인합니다. 로그인하지 않았으면 로그인 과정을 시작합니다.

    - 로그인 인터페이스에 문자열을 전달하면 이 환경 변수는 무시됩니다.
    - 사용자가 이미 로그인한 경우 이 환경 변수가 로컬에 저장된 로그인 정보보다 우선합니다.

- **SWANLAB_PROJECT** (`str`, *선택*, 기본값 `None`):
      결과를 다른 프로젝트에 저장하려면 사용자 정의 문자열로 설정하세요. 지정하지 않으면 현재 실행 디렉터리의
      이름을 사용합니다.

- **SWANLAB_LOG_DIR** (`str`, *선택*, 기본값 `swanlog`):
      이 환경 변수는 로컬 모드로 실행할 때 로그 파일의 저장 경로를 지정합니다.
      기본적으로 로그는 작업 디렉터리 아래 swanlog라는 폴더에 저장됩니다.

- **SWANLAB_MODE** (`Literal["local", "cloud", "disabled"]`, *선택*, 기본값 `cloud`):
      SwanLab의 파싱 모드로, 운영자가 등록한 콜백이 관련됩니다. 현재 local, cloud, disabled의 세 가지 모드가
      있습니다. 참고: 대소문자를 구분합니다. 자세한 내용은
      [여기](https://docs.swanlab.cn/en/api/py-init.html#swanlab-init)를 확인하세요.

- **SWANLAB_LOG_MODEL** (`str`, *선택*, 기본값 `None`):
      SwanLab은 현재 저장 모드 기능을 지원하지 않습니다. 이 기능은 향후 릴리스에서 제공될 예정입니다.

- **SWANLAB_WEB_HOST** (`str`, *선택*, 기본값 `None`):
      비공개 버전용 SwanLab 클라우드 환경의 웹 주소입니다(무료).

- **SWANLAB_API_HOST** (`str`, *선택*, 기본값 `None`):
      비공개 버전용 SwanLab 클라우드 환경의 API 주소입니다(무료).

- **SWANLAB_RUN_ID** (`str`, *선택*, 기본값 `None`):
      이전 실행을 재개할 실험 ID입니다. 기존 실험을 계속하려면 `SWANLAB_RESUME`과 함께 사용하세요.

- **SWANLAB_RESUME** (`str`, *선택*, 기본값 `None`):
      재개 모드입니다(`"must"`, `"allow"`, `"never"`). `resume_from_checkpoint`를 사용하면 기본값은 `"allow"`입니다.


## TrainerCallback


### `transformers.TrainerCallback` {#transformers.TrainerCallback}

```python
class transformers.TrainerCallback()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L295)

일부 이벤트에서 학습 루프의 상태를 살펴보고 결정을 내리는 객체를 위한 클래스입니다. 각 이벤트에서 다음 인수를 사용할 수 있습니다.

**매개변수:**

- **`args`** ([`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)):

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 인스턴스화하는 데 사용한 학습 인수입니다.

- **`state`** ([`TrainerState`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerState)):

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 현재 상태입니다.

- **`control`** ([`TrainerControl`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerControl)):

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 반환되어 몇 가지 결정을 내리는 데 사용할 수 있는 객체입니다.

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) 또는 `torch.nn.Module`):

    학습 중인 모델입니다.

- **`processing_class`** ([`PreTrainedTokenizer` 또는 `BaseImageProcessor` 또는 `ProcessorMixin` 또는 `FeatureExtractionMixin`]):

    데이터를 인코딩하는 데 사용하는 처리 클래스입니다. 토크나이저, 프로세서, 이미지 프로세서 또는 특징 추출기일 수 있습니다.

- **`optimizer`** (`torch.optim.Optimizer`):

    학습 스텝에 사용하는 옵티마이저입니다.

- **`lr_scheduler`** (`torch.optim.lr_scheduler.LambdaLR`):

    학습률을 설정하는 데 사용하는 스케줄러입니다.

- **`train_dataloader`** (`torch.utils.data.DataLoader`, *선택*):

    학습에 사용하는 현재 데이터로더입니다.

- **`eval_dataloader`** (`torch.utils.data.DataLoader`, *선택*):

    평가에 사용하는 현재 데이터로더입니다.

- **`metrics`** (`dict[str, float]`):

    마지막 평가 단계에서 계산한 지표입니다.

    `on_evaluate` 이벤트에서만 접근할 수 있습니다.

- **`logs`** (`dict[str, float]`):

    로깅할 값입니다.

    `on_log` 이벤트에서만 접근할 수 있습니다.

`control` 객체는 콜백이 변경할 수 있는 유일한 객체이며, 이 경우 이를 변경하는 이벤트는 수정된 버전을 반환해야 합니다.

`args`, `state`, `control` 인수는 모든 이벤트에서 위치 인수이며, 나머지는 모두 `kwargs`로 묶입니다. 이를 사용하는 이벤트의 시그니처에서 필요한 인수를 언패킹할 수 있습니다. 예로 간단한 [`PrinterCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.PrinterCallback)의 코드를 참고하세요.

**예제:**

```python
class PrinterCallback(TrainerCallback):
    def on_log(self, args, state, control, logs=None, **kwargs):
        _ = logs.pop("total_flos", None)
        if state.is_local_process_zero:
            print(logs)
```

#### `on_init_end` {#transformers.TrainerCallback.on_init_end}

```python
on_init_end(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L346)

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 초기화가 끝날 때 호출되는 이벤트입니다.

#### `on_train_begin` {#transformers.TrainerCallback.on_train_begin}

```python
on_train_begin(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L351)

학습이 시작될 때 호출되는 이벤트입니다.

#### `on_train_end` {#transformers.TrainerCallback.on_train_end}

```python
on_train_end(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L356)

학습이 끝날 때 호출되는 이벤트입니다.

#### `on_epoch_begin` {#transformers.TrainerCallback.on_epoch_begin}

```python
on_epoch_begin(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L361)

에폭이 시작될 때 호출되는 이벤트입니다.

#### `on_epoch_end` {#transformers.TrainerCallback.on_epoch_end}

```python
on_epoch_end(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L366)

에폭이 끝날 때 호출되는 이벤트입니다.

#### `on_step_begin` {#transformers.TrainerCallback.on_step_begin}

```python
on_step_begin(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L371)

학습 스텝이 시작될 때 호출되는 이벤트입니다. 그래디언트 누적을 사용하면 학습 스텝 하나가 여러 입력을 받을 수 있습니다.

#### `on_pre_optimizer_step` {#transformers.TrainerCallback.on_pre_optimizer_step}

```python
on_pre_optimizer_step(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L377)

그래디언트 클리핑 후, 옵티마이저 스텝 전에 호출되는 이벤트입니다. 그래디언트를 모니터링하는 데 유용합니다.

#### `on_optimizer_step` {#transformers.TrainerCallback.on_optimizer_step}

```python
on_optimizer_step(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L382)

옵티마이저 스텝 후, 그래디언트를 0으로 초기화하기 전에 호출되는 이벤트입니다. 그래디언트를 모니터링하는 데 유용합니다.

#### `on_substep_end` {#transformers.TrainerCallback.on_substep_end}

```python
on_substep_end(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L387)

그래디언트 누적 중 하위 스텝이 끝날 때 호출되는 이벤트입니다.

#### `on_step_end` {#transformers.TrainerCallback.on_step_end}

```python
on_step_end(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L392)

학습 스텝이 끝날 때 호출되는 이벤트입니다. 그래디언트 누적을 사용하면 학습 스텝 하나가 여러 입력을 받을 수 있습니다.

#### `on_evaluate` {#transformers.TrainerCallback.on_evaluate}

```python
on_evaluate(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L398)

평가 단계 후에 호출되는 이벤트입니다.

#### `on_predict` {#transformers.TrainerCallback.on_predict}

```python
on_predict(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    metrics,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L403)

예측에 성공한 뒤 호출되는 이벤트입니다.

#### `on_save` {#transformers.TrainerCallback.on_save}

```python
on_save(args: TrainingArguments, state: TrainerState, control: TrainerControl, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L408)

체크포인트 저장 후에 호출되는 이벤트입니다.

#### `on_log` {#transformers.TrainerCallback.on_log}

```python
on_log(args: TrainingArguments, state: TrainerState, control: TrainerControl, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L413)

마지막 로그를 로깅한 뒤 호출되는 이벤트입니다.

#### `on_prediction_step` {#transformers.TrainerCallback.on_prediction_step}

```python
on_prediction_step(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L418)

예측 스텝 후에 호출되는 이벤트입니다.

#### `on_push_begin` {#transformers.TrainerCallback.on_push_begin}

```python
on_push_begin(
    args: TrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L423)

Trainer.push_to_hub와 Trainer._push_from_checkpoint가 시작될 때, 모델을 허브에 푸시하기 전에 호출되는 이벤트입니다.


다음은 PyTorch [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 사용자 정의 콜백을 등록하는 예입니다.

```python
class MyCallback(TrainerCallback):
    "A callback that prints a message at the beginning of training"

    def on_train_begin(self, args, state, control, **kwargs):
        print("Starting training")


trainer = Trainer(
    model,
    args,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    callbacks=[MyCallback],  # We can either pass the callback class this way or an instance of it (MyCallback())
)
```

콜백을 등록하는 또 다른 방법은 다음과 같이 `trainer.add_callback()`을 호출하는 것입니다.

```python
trainer = Trainer(...)
trainer.add_callback(MyCallback)
# Alternatively, we can pass an instance of the callback class
trainer.add_callback(MyCallback())
```

## TrainerState


### `transformers.TrainerState` {#transformers.TrainerState}

```python
class transformers.TrainerState(
    epoch: float = 0,
    global_step: int = 0,
    max_steps: int = 0,
    logging_steps: int = 500,
    eval_steps: int = 500,
    save_steps: int = 500,
    train_batch_size: int | None = None,
    num_train_epochs: int = 0,
    num_input_tokens_seen: int = 0,
    total_flos: float = 0,
    log_history: list[dict[str, float]] = None,
    best_metric: float | None = None,
    best_global_step: int | None = None,
    best_model_checkpoint: str | None = None,
    is_local_process_zero: bool = True,
    is_world_process_zero: bool = True,
    is_hyper_param_search: bool = False,
    trial_name: str | None = None,
    trial_params: dict[str, str | float | int | bool] | None = None,
    stateful_callbacks: list['TrainerCallback'] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L35)

체크포인트를 저장할 때 모델 및 옵티마이저와 함께 저장되고 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)에 전달되는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 내부 상태를 담은 클래스입니다.

!!! tip

    이 클래스 전체에서 스텝 하나는 업데이트 스텝 하나로 이해해야 합니다. 그래디언트 누적을 사용하면 업데이트 스텝 하나에 여러 번의 순전파와 역전파가 필요할 수 있습니다. `gradient_accumulation_steps=n`을 사용하면 업데이트 스텝 하나에 *n*개의 배치를 거쳐야 합니다.


**매개변수:**

- **`epoch`** (`float`, *선택*):

    학습 중에만 설정되며, 학습이 진행 중인 에폭을 나타냅니다(소수 부분은 현재 에폭이 완료된 비율).

- **`global_step`** (`int`, *선택*, 기본값 0):

    학습 중에 완료된 업데이트 스텝 수를 나타냅니다.

- **`max_steps`** (`int`, *선택*, 기본값 0):

    현재 학습 중에 수행할 업데이트 스텝 수입니다.

- **`logging_steps`** (`int`, *선택*, 기본값 500):

    X 업데이트 스텝마다 로깅합니다.

- **`eval_steps`** (`int`, *선택*):

    X 스텝마다 평가를 실행합니다.

- **`save_steps`** (`int`, *선택*, 기본값 500):

    X 업데이트 스텝마다 체크포인트를 저장합니다.

- **`train_batch_size`** (`int`, *선택*):

    학습 데이터로더의 배치 크기입니다. `auto_find_batch_size`를 사용한 경우에만 필요합니다.

- **`num_input_tokens_seen`** (`int`, *선택*, 기본값 0):

    입력 토큰을 추적할 때, 학습 중에 본 토큰 수입니다(예측 토큰 수가 아니라 입력 토큰 수).

- **`total_flos`** (`float`, *선택*, 기본값 0):

    학습이 시작된 이후 모델이 수행한 부동소수점 연산의 총수입니다(오버플로를 피하기 위해 float으로 저장).

- **`log_history`** (`list[dict[str, float]]`, *선택*):

    학습이 시작된 이후 기록된 로그의 리스트입니다.

- **`best_metric`** (`float`, *선택*):

    최고 모델을 추적할 때, 지금까지 나온 최고 지표의 값입니다.

- **`best_global_step`** (`int`, *선택*):

    최고 모델을 추적할 때, 최고 지표가 나온 스텝입니다. `best_model_checkpoint`를 설정하는 데 사용합니다.

- **`best_model_checkpoint`** (`str`, *선택*):

    최고 모델을 추적할 때, 지금까지 나온 최고 모델의 체크포인트 이름 값입니다.

- **`is_local_process_zero`** (`bool`, *선택*, 기본값 `True`):

    이 프로세스가 로컬(예: 여러 머신에서 분산 방식으로 학습할 때 한 머신) 메인 프로세스인지 여부입니다.

- **`is_world_process_zero`** (`bool`, *선택*, 기본값 `True`):

    이 프로세스가 전역 메인 프로세스인지 여부입니다(여러 머신에서 분산 방식으로 학습할 때 한 프로세스에서만 `True`가 됨).

- **`is_hyper_param_search`** (`bool`, *선택*, 기본값 `False`):

    Trainer.hyperparameter_search를 사용한 하이퍼파라미터 탐색을 진행 중인지 여부입니다. TensorBoard에 데이터를 로깅하는 방식에 영향을 줍니다.

- **`stateful_callbacks`** (`list[StatefulTrainerCallback]`, *선택*):

    상태를 저장하거나 복원해야 하는, `Trainer`에 연결된 콜백입니다. 해당 콜백은 `state` 및 `from_state` 함수를 구현해야 합니다.

#### `save_to_json` {#transformers.TrainerState.save_to_json}

```python
save_to_json(json_path: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L143)

이 인스턴스의 내용을 `json_path` 안에 JSON 형식으로 저장합니다.

#### `load_from_json` {#transformers.TrainerState.load_from_json}

```python
load_from_json(json_path: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L150)

`json_path`의 내용으로 인스턴스를 생성합니다.

#### `compute_steps` {#transformers.TrainerState.compute_steps}

```python
compute_steps(args, max_steps)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L156)

비율인지 여부에 따라 로깅, 평가, 저장 스텝의 절댓값을 계산해 저장합니다.

#### `init_training_references` {#transformers.TrainerState.init_training_references}

```python
init_training_references(trainer, max_steps, num_train_epochs, trial)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L169)

필요한 초기 학습 참조를 `self`에 저장합니다.


## TrainerControl


### `transformers.TrainerControl` {#transformers.TrainerControl}

```python
class transformers.TrainerControl(
    should_training_stop: bool = False,
    should_epoch_stop: bool = False,
    should_save: bool = False,
    should_evaluate: bool = False,
    should_log: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_callback.py#L234)

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 제어 흐름을 처리하는 클래스입니다. [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)이 학습 루프의 일부 스위치를 활성화하는 데 이 클래스를 사용합니다.

**매개변수:**

- **`should_training_stop`** (`bool`, *선택*, 기본값 `False`):

    학습을 중단해야 하는지 여부입니다.

    `True`이면 이 변수는 `False`로 되돌아가지 않습니다. 학습은 그대로 중지됩니다.

- **`should_epoch_stop`** (`bool`, *선택*, 기본값 `False`):

    현재 에폭을 중단해야 하는지 여부입니다.

    `True`이면 이 변수는 다음 에폭이 시작될 때 `False`로 되돌아갑니다.

- **`should_save`** (`bool`, *선택*, 기본값 `False`):

    이 스텝에서 모델을 저장해야 하는지 여부입니다.

    `True`이면 이 변수는 다음 스텝이 시작될 때 `False`로 되돌아갑니다.

- **`should_evaluate`** (`bool`, *선택*, 기본값 `False`):

    이 스텝에서 모델을 평가해야 하는지 여부입니다.

    `True`이면 이 변수는 다음 스텝이 시작될 때 `False`로 되돌아갑니다.

- **`should_log`** (`bool`, *선택*, 기본값 `False`):

    이 스텝에서 로그를 보고해야 하는지 여부입니다.

    `True`이면 이 변수는 다음 스텝이 시작될 때 `False`로 되돌아갑니다.
