<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/hpo_train | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 하이퍼파라미터 탐색

학습률, 배치 크기, 에포크 수 같은 하이퍼파라미터는 학습 결과에 큰 영향을 줍니다. [`Trainer.hyperparameter_search`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.hyperparameter_search)는 서로 다른 값의 조합으로 여러 시행(trial)을 실행해 가장 좋은 조합을 찾아 반환합니다.

각 시행은 `model_init`으로 새 모델을 초기화하고, 새 하이퍼파라미터를 샘플링하고, 전체 학습 루프를 실행한 다음, 탐색 백엔드에 목적 함수 값을 보고합니다. 백엔드는 각 목적 함수 값을 다음 시행에 활용합니다. 모든 시행이 끝나면 가장 좋은 하이퍼파라미터가 `BestRun`으로 반환됩니다.

## 모델 초기화하기

이전 실행의 상태가 남지 않도록 각 시행을 새 모델로 시작하세요. `model_init`은 각 시행이 시작될 때 호출되어 새 모델 인스턴스를 반환하므로, 모든 시행이 같은 초기 가중치에서 시작합니다.

```py
from transformers import AutoModelForCausalLM

def model_init(trial):
    return AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B")

trainer = Trainer(
    model_init=model_init,
    args=args,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
)
```

`model=`과 `model_init=`을 함께 전달하지 마세요. 함께 전달하면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 오류가 발생합니다.

## 탐색 공간 정의하기

탐색 공간을 정의하는 함수를 만듭니다. 형식은 백엔드에 따라 다릅니다. `hp_space` 함수를 정의하지 않으면 기본 탐색은 `learning_rate`, `num_train_epochs`, `per_device_train_batch_size`를 대상으로 합니다.

```bash
# install one of these hyperparam search backends
pip install optuna
pip install wandb
pip install ray[tune]
```


=== "Optuna"

    [Optuna](https://optuna.readthedocs.io/en/stable/index.html)는 하이퍼파라미터 최적화를 위한 가벼운 프레임워크입니다.

    ```py
    def hp_space(trial):
        return {
            "learning_rate": trial.suggest_float("learning_rate", 1e-6, 1e-4, log=True),
            "per_device_train_batch_size": trial.suggest_categorical("per_device_train_batch_size", [16, 32, 64, 128]),
        }
    ```

=== "Ray Tune"

    [Ray Tune](https://docs.ray.io/en/latest/tune/index.html)은 시행을 여러 머신에 분산할 수도 있는 확장 가능한 하이퍼파라미터 튜닝 라이브러리입니다.

    ```py
    from ray import tune

    def hp_space(trial):
        return {
            "learning_rate": tune.loguniform(1e-6, 1e-4),
            "per_device_train_batch_size": tune.choice([16, 32, 64, 128]),
        }
    ```

=== "Weights & Biases"

    [Weights & Biases](https://docs.wandb.ai/)는 하이퍼파라미터 탐색이 내장된 실험 추적 플랫폼입니다. 베이지안, 무작위, 그리드 탐색 전략을 지원합니다.

    ```py
    def hp_space(trial):
        return {
            "method": "random",
            "metric": {"name": "objective", "goal": "minimize"},
            "parameters": {
                "learning_rate": {"distribution": "uniform", "min": 1e-6, "max": 1e-4},
                "per_device_train_batch_size": {"values": [16, 32, 64, 128]},
            },
        }
    ```


## 탐색 실행하기

최적화 대상을 정의하는 `compute_objective` 함수를 선택적으로 제공합니다. 기본값은 `eval_loss`가 있으면 그 값이고, 없으면 모든 지표 값의 합입니다. 이런 대체 동작에 의존하지 않으려면 함수를 명시적으로 전달하세요. 탐색 `backend`는 주어진 `direction`으로 `n_trials`번 실행하며 목적 함수를 최적화합니다.

```py
def compute_objective(metrics):
    return metrics["eval_loss"]

best_run = trainer.hyperparameter_search(
    hp_space=hp_space,
    compute_objective=compute_objective,
    n_trials=30,               # how many trials to run
    direction="minimize",      # or "maximize" for metrics like accuracy/F1
    backend="optuna",          # "optuna", "ray", or "wandb"
)
```

[`hyperparameter_search`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.hyperparameter_search)는 목적 함수 값과 가장 좋은 하이퍼파라미터 조합이 담긴 `BestRun`을 반환합니다.

```py
best_run = trainer.hyperparameter_search(...)

best_run.objective        # 0.38  (best eval loss)
best_run.hyperparameters  # {"learning_rate": 5e-5, "num_train_epochs": 4, ...}
```

가장 좋은 하이퍼파라미터를 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 적용하고 전체 데이터세트로 다시 학습합니다.
