<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/hpo/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 하이퍼파라미터 최적화

[`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)는 `transformers`를 사용해 하이퍼파라미터 최적화를 지원하며, 이를 통해 네 가지 하이퍼파라미터 탐색 백엔드인 [optuna](https://optuna.org/), [sigopt](https://sigopt.org/), [raytune](https://docs.ray.io/en/latest/tune/index.html), [wandb](https://wandb.ai/site/sweeps)를 사용할 수 있습니다. 사용하기 전에 원하는 백엔드를 설치해야 합니다.

```text
pip install optuna/sigopt/wandb/ray[tune] 
```

이 페이지에서는 optuna 백엔드로 하이퍼파라미터 최적화 기능을 사용하는 방법을 보여 줍니다. 다른 백엔드의 사용법도 비슷하지만, 자세한 내용은 각 문서나 [transformers HPO 문서](https://huggingface.co/docs/transformers/en/hpo_train)를 참고하세요.

## HPO 구성 요소

하이퍼파라미터 최적화 과정은 다음 구성 요소로 이루어집니다.

- [**하이퍼파라미터 탐색 공간**](#hyperparameter-search-space): 하이퍼파라미터 값의 범위를 지정합니다.
- [**모델 초기화**](#model-initialization): 시행(trial)을 위한 SentenceTransformer 모델을 초기화합니다.
- [**손실 초기화**](#loss-initialization): 모델이 주어지면 손실 함수를 초기화합니다.
- [**목표 계산**](#compute-objective): 최소화하거나 최대화할 값을 결정합니다.

### 하이퍼파라미터 탐색 공간

하이퍼파라미터 탐색 공간은 하이퍼파라미터와 각각의 탐색 공간으로 이루어진 딕셔너리를 반환하는 함수로 정의합니다. 다음은 `optuna`를 사용해 SentenceTransformer 모델의 하이퍼파라미터를 정의하는 탐색 공간 함수의 예입니다.

```python
def hpo_search_space(trial):
    return {
        "num_train_epochs": trial.suggest_int("num_train_epochs", 1, 2),
        "per_device_train_batch_size": trial.suggest_int("per_device_train_batch_size", 32, 128),
        "warmup_steps": trial.suggest_float("warmup_steps", 0, 0.3),
        "learning_rate": trial.suggest_float("learning_rate", 1e-6, 1e-4, log=True),
    }
```

### 모델 초기화

모델 초기화 함수는 현재 "시행"의 하이퍼파라미터를 입력으로 받아 SentenceTransformer 모델을 반환하는 함수입니다. 일반적으로 이 함수는 매우 간단합니다. 다음은 모델 초기화 함수의 예입니다.

```python
def hpo_model_init(trial):
    return SentenceTransformer("distilbert/distilbert-base-uncased")
```

### 손실 초기화

손실 초기화 함수는 현재 시행용으로 초기화된 모델을 받아 손실 함수를 반환하는 함수입니다. 다음은 손실 초기화 함수의 예입니다.

```python
def hpo_loss_init(model):
    return CosineSimilarityLoss(model)
```

### 목표 계산

목표 계산 함수는 평가 `metrics`를 받아 최소화하거나 최대화할 float 값을 반환하는 함수입니다. 다음은 목표 계산 함수의 예입니다.

```python
def hpo_compute_objective(metrics):
    return metrics["eval_sts-dev_spearman_cosine"]
```

> `metrics`의 딕셔너리 키 앞에는 모두 `eval_`이 붙습니다. 또한 평가기의 성능을 최대화하고 싶다면 평가기의 `name`도 `-`와 함께 앞에 붙는다는 점에 유의하세요. 따라서 `name="stsb_dev"`로 초기화한 [`EmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator)의 `spearman_cosine`을 최적화하려면 `hpo_compute_objective`에서 `eval_sts-dev_spearman_cosine` 키를 사용합니다.
>
> 또 다른 흔한 선택은 `eval_loss`를 사용하는 것입니다.

## 모두 합치기

일반적인 학습 루프라면 무엇이든 HPO를 수행할 수 있으며, [`SentenceTransformerTrainer.train`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.train) 대신 [`SentenceTransformerTrainer.hyperparameter_search`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.hyperparameter_search)를 호출한다는 점만 다릅니다. 다음은 모두 합친 예입니다.

!!! info "문서"

    1. [sentence-transformers/all-nli](https://huggingface.co/datasets/sentence-transformers/all-nli)
    2. [`EmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sentence_transformer/evaluation.html#sentence_transformers.sentence_transformer.evaluation.EmbeddingSimilarityEvaluator)
    3. [하이퍼파라미터 탐색 공간](#hyperparameter-search-space)
    4. [모델 초기화](#model-initialization)
    5. [손실 초기화](#loss-initialization)
    6. [목표 계산](#compute-objective)
    7. [`SentenceTransformerTrainingArguments`](https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments)
    8. [`SentenceTransformerTrainer`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer)
    9. [`hyperparameter_search()`](https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.hyperparameter_search)

```python
from sentence_transformers import SentenceTransformer, SentenceTransformerTrainer, SentenceTransformerTrainingArguments
from sentence_transformers.sentence_transformer.evaluation import EmbeddingSimilarityEvaluator, SimilarityFunction
from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss
from sentence_transformers.sentence_transformer.training_args import BatchSamplers
from datasets import load_dataset

# 1. Load the AllNLI dataset: https://huggingface.co/datasets/sentence-transformers/all-nli, only 10k train and 1k dev
train_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="train[:10000]")
eval_dataset = load_dataset("sentence-transformers/all-nli", "triplet", split="dev[:1000]")

# 2. Create an evaluator to perform useful HPO
stsb_eval_dataset = load_dataset("sentence-transformers/stsb", split="validation")
dev_evaluator = EmbeddingSimilarityEvaluator(
    sentences1=stsb_eval_dataset["sentence1"],
    sentences2=stsb_eval_dataset["sentence2"],
    scores=stsb_eval_dataset["score"],
    main_similarity=SimilarityFunction.COSINE,
    name="sts-dev",
)

# 3. Define the Hyperparameter Search Space
def hpo_search_space(trial):
    return {
        "num_train_epochs": trial.suggest_int("num_train_epochs", 1, 2),
        "per_device_train_batch_size": trial.suggest_int("per_device_train_batch_size", 32, 128),
        "warmup_steps": trial.suggest_float("warmup_steps", 0, 0.3),
        "learning_rate": trial.suggest_float("learning_rate", 1e-6, 1e-4, log=True),
    }

# 4. Define the Model Initialization
def hpo_model_init(trial):
    return SentenceTransformer("distilbert/distilbert-base-uncased")

# 5. Define the Loss Initialization
def hpo_loss_init(model):
    return MultipleNegativesRankingLoss(model)

# 6. Define the Objective Function
def hpo_compute_objective(metrics):
    """
    Valid keys are: 'eval_loss', 'eval_sts-dev_pearson_cosine', 'eval_sts-dev_spearman_cosine',
    'eval_sts-dev_pearson_manhattan', 'eval_sts-dev_spearman_manhattan', 'eval_sts-dev_pearson_euclidean',
    'eval_sts-dev_spearman_euclidean', 'eval_sts-dev_pearson_dot', 'eval_sts-dev_spearman_dot',
    'eval_sts-dev_pearson_max', 'eval_sts-dev_spearman_max', 'eval_runtime', 'eval_samples_per_second',
    'eval_steps_per_second', 'epoch'

    due to the evaluator that we're using.
    """
    return metrics["eval_sts-dev_spearman_cosine"]

# 7. Define the training arguments
args = SentenceTransformerTrainingArguments(
    # Required parameter:
    output_dir="checkpoints",
    # Optional training parameters:
    # max_steps=10000, # We might want to limit the number of steps for HPO
    fp16=True,  # Set to False if you get an error that your GPU can't run on FP16
    bf16=False,  # Set to True if you have a GPU that supports BF16
    batch_sampler=BatchSamplers.NO_DUPLICATES,  # MultipleNegativesRankingLoss benefits from no duplicate samples in a batch
    # Optional tracking/debugging parameters:
    eval_strategy="no", # We don't need to evaluate/save during HPO
    save_strategy="no",
    logging_steps=10,
    run_name="hpo",  # Will be used in W&B if `wandb` is installed
)

# 8. Create the trainer with model_init rather than model
trainer = SentenceTransformerTrainer(
    model=None,
    args=args,
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    evaluator=dev_evaluator,
    model_init=hpo_model_init,
    loss=hpo_loss_init,
)

# 9. Perform the HPO
best_trial = trainer.hyperparameter_search(
    hp_space=hpo_search_space,
    compute_objective=hpo_compute_objective,
    n_trials=20,
    direction="maximize",
    backend="optuna",
)
print(best_trial)
```

```text
[I 2024-05-17 15:10:47,844] Trial 0 finished with value: 0.7889856589698055 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 123, 'warmup_steps': 0.07380948785410107, 'learning_rate': 2.686331417509812e-06}. Best is trial 0 with value: 0.7889856589698055.
[I 2024-05-17 15:12:13,283] Trial 1 finished with value: 0.7927780672090986 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 69, 'warmup_steps': 0.2927897848007451, 'learning_rate': 5.885372118095137e-06}. Best is trial 1 with value: 0.7927780672090986.
[I 2024-05-17 15:12:43,896] Trial 2 finished with value: 0.7684829743509601 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 114, 'warmup_steps': 0.0739429232666916, 'learning_rate': 7.344415188959276e-05}. Best is trial 1 with value: 0.7927780672090986.
[I 2024-05-17 15:14:49,730] Trial 3 finished with value: 0.7873032743147989 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 43, 'warmup_steps': 0.15184370143796674, 'learning_rate': 9.703232080395476e-06}. Best is trial 1 with value: 0.7927780672090986.
[I 2024-05-17 15:15:39,597] Trial 4 finished with value: 0.7759251781929949 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 127, 'warmup_steps': 0.263946220093495, 'learning_rate': 1.231454337152625e-06}. Best is trial 1 with value: 0.7927780672090986.
[I 2024-05-17 15:17:02,191] Trial 5 finished with value: 0.7964580509886684 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 34, 'warmup_steps': 0.2276865359631089, 'learning_rate': 7.889007438884571e-06}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:18:55,559] Trial 6 finished with value: 0.7901878917859169 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 48, 'warmup_steps': 0.23228838664572948, 'learning_rate': 2.883013292682523e-06}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:20:27,027] Trial 7 finished with value: 0.7935671067660925 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 62, 'warmup_steps': 0.22061123927198237, 'learning_rate': 2.95413457610349e-06}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:22:23,147] Trial 8 finished with value: 0.7848123114933252 and parameters: {'num_train_epochs': 2, 'per_device_train_batch_size': 45, 'warmup_steps': 0.23071701022961139, 'learning_rate': 9.793681667449783e-06}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:22:52,826] Trial 9 finished with value: 0.7909708416168918 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 121, 'warmup_steps': 0.22440506724181647, 'learning_rate': 4.0744671365843346e-05}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:23:30,395] Trial 10 finished with value: 0.7928991732385567 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 89, 'warmup_steps': 0.14607293301068847, 'learning_rate': 2.5557492055039498e-05}. Best is trial 5 with value: 0.7964580509886684.
[I 2024-05-17 15:24:18,024] Trial 11 finished with value: 0.7991870087507459 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 66, 'warmup_steps': 0.16886154348739527, 'learning_rate': 3.705926066938032e-06}. Best is trial 11 with value: 0.7991870087507459.
[I 2024-05-17 15:25:44,198] Trial 12 finished with value: 0.7923304174306207 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 33, 'warmup_steps': 0.15953772535423974, 'learning_rate': 1.8076298025704224e-05}. Best is trial 11 with value: 0.7991870087507459.
[I 2024-05-17 15:26:20,739] Trial 13 finished with value: 0.8020260244040395 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 90, 'warmup_steps': 0.18105202625281253, 'learning_rate': 5.513908793512551e-06}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:26:57,783] Trial 14 finished with value: 0.7571110256860063 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 95, 'warmup_steps': 0.00122391151793258, 'learning_rate': 1.0432486633629492e-06}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:27:32,581] Trial 15 finished with value: 0.8009013936824717 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 101, 'warmup_steps': 0.1761274711346081, 'learning_rate': 4.5918293464430035e-06}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:28:05,850] Trial 16 finished with value: 0.8017668050806169 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 103, 'warmup_steps': 0.10766501647726355, 'learning_rate': 5.0309795522333e-06}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:28:37,393] Trial 17 finished with value: 0.7769412380909586 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 108, 'warmup_steps': 0.1036610178950246, 'learning_rate': 1.7747598626081271e-06}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:29:19,340] Trial 18 finished with value: 0.8011921300048339 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 80, 'warmup_steps': 0.117014165550441, 'learning_rate': 1.238558867958792e-05}. Best is trial 13 with value: 0.8020260244040395.
[I 2024-05-17 15:29:59,508] Trial 19 finished with value: 0.8027501854704168 and parameters: {'num_train_epochs': 1, 'per_device_train_batch_size': 84, 'warmup_steps': 0.014601112207929548, 'learning_rate': 5.627813947769514e-06}. Best is trial 19 with value: 0.8027501854704168.

BestRun(run_id='19', objective=0.8027501854704168, hyperparameters={'num_train_epochs': 1, 'per_device_train_batch_size': 84, 'warmup_steps': 0.014601112207929548, 'learning_rate': 5.627813947769514e-06}, run_summary=None)
```

보시다시피 가장 좋은 하이퍼파라미터는 STS(dev) 벤치마크에서 스피어만 상관계수 **0.802**에 도달했습니다. 참고로 기본 학습 인수(`per_device_train_batch_size=8`, `learning_rate=5e-5`)로 학습하면 **0.736**, 경험을 바탕으로 고른 하이퍼파라미터(`per_device_train_batch_size=64`, `learning_rate=2e-5`)로 학습하면 **0.783**의 스피어만 상관계수를 얻습니다. 따라서 여기서는 HPO가 모델 성능을 높이는 데 매우 효과적이었습니다.

## 예제 스크립트

- [hpo_nli.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sentence_transformer/training/hpo/hpo_nli.py) - AllNLI 데이터세트에서 하이퍼파라미터 최적화를 수행하는 예제 스크립트입니다.
