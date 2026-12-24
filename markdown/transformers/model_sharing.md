<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/model_sharing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 공유하기

Hugging Face [Hub](https://hf.co/models)는 온갖 유형과 크기의 모델을 공유하고 찾고 사용하는 플랫폼입니다. 모두를 위한 오픈소스 머신러닝을 발전시킬 수 있도록 모델을 Hub에 공유할 것을 강력히 권장합니다!

이 가이드에서는 Transformers에서 모델을 Hub에 공유하는 방법을 보여 줍니다.

## 설정하기

모델을 Hub에 공유하려면 Hugging Face [계정](https://hf.co/join)이 필요합니다. [사용자 액세스 토큰](https://hf.co/docs/hub/security-tokens#user-access-tokens)(기본적으로 [캐시](installation.md#cache-directory)에 저장됨)을 만들고 명령줄이나 노트북에서 계정에 로그인하세요.


=== "huggingface-CLI"

    ```bash
    hf auth login
    ```

=== "notebook"

    ```py
    from huggingface_hub import notebook_login

    notebook_login()
    ```


## 저장소 기능

[YouTube](https://www.youtube.com/watch?v=XvSGPZFEjDY)

각 모델 저장소는 버전 관리, 커밋 기록, 변경 내용 시각화 기능을 제공합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/vis_diff.png)


버전 관리는 [Git](https://git-scm.com/)과 [Git Large File Storage(LFS)](https://git-lfs.github.com/)를 기반으로 하며, 커밋 해시, 태그, 브랜치로 모델 버전을 지정하는 방법인 리비전을 사용할 수 있게 합니다.

예를 들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)의 `revision` 매개변수를 사용하면 커밋 해시로 특정 모델 버전을 불러올 수 있습니다.

```py
model = AutoModel.from_pretrained(
    "julien-c/EsperBERTo-small", revision="4c77982"
)
```

브랜치나 태그에서 불러오면 그 호출의 모든 파일이 하나의 커밋으로 고정되고, 모든 파일을 그 커밋에서 가져옵니다.

이 고정은 해당 호출 동안에만 유지됩니다. 여러 실행에서 재현성을 확보하려면 커밋 해시나 고정된 것으로 취급하는 태그를 명시적으로 전달하세요. `main`이나 움직이는 다른 브랜치가 실행 사이에 그대로일 것이라고 가정하지 마세요.

모델 저장소는 모델에 접근할 수 있는 사람을 제어하는 [접근 제한](https://hf.co/docs/hub/models-gated)도 지원합니다. 접근 제한은 연구 모델을 공개하기 전에 선별된 사용자 그룹이 미리 볼 수 있게 할 때 흔히 사용합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/gated-model.png)


모델 저장소에는 사용자가 Hub에서 모델과 직접 상호작용할 수 있는 추론 [위젯](https://hf.co/docs/hub/models-widgets)도 있습니다.

자세한 내용은 Hub의 [모델](https://hf.co/docs/hub/models) 문서를 확인하세요.

## 모델 업로드하기

선호하는 작업 방식에 따라 모델을 Hub에 업로드하는 방법이 여러 가지 있습니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 푸시하거나, 모델에서 직접 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)를 호출하거나, Hub 웹 인터페이스를 사용할 수 있습니다.

[YouTube](https://www.youtube.com/watch?v=Z1-XMy-GNLQ)

### Trainer

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 학습이 끝난 후 모델을 Hub에 직접 푸시할 수 있습니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `push_to_hub=True`로 설정하고 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다. 학습이 완료되면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)를 호출해 모델을 업로드합니다.

[`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)는 학습 하이퍼파라미터와 결과 같은 유용한 정보를 모델 카드에 자동으로 추가합니다.

```py
from transformers import TrainingArguments, Trainer

training_args = TrainingArguments(output_dir="my-awesome-model", push_to_hub=True)
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=small_train_dataset,
    eval_dataset=small_eval_dataset,
    compute_metrics=compute_metrics,
)
trainer.push_to_hub()
```

모델을 비공개 저장소에 업로드하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `hub_private_repo=True`로 설정합니다. 저장소가 아직 만들어지지 않았다면(예: [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `push_to_hub=False`인 경우) 대신 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)에 `private=True`를 전달할 수도 있습니다. `private` 인수는 저장소를 만들 때만 적용되므로 기존 저장소의 공개 여부는 바뀌지 않습니다.

```py
trainer.push_to_hub(private=True)
```

### PushToHubMixin

[`PushToHubMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin)은 모델이나 토크나이저를 Hub에 푸시하는 기능을 제공합니다.

모델에서 직접 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub)를 호출해 Hub에 업로드합니다. 그러면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub)에 지정한 모델 이름으로 네임스페이스 아래에 저장소가 만들어집니다.

```py
model.push_to_hub("my-awesome-model")
```

토크나이저 같은 다른 객체도 같은 방법으로 Hub에 푸시합니다.

```py
tokenizer.push_to_hub("my-awesome-model")
```

이제 Hugging Face 프로필에 새로 만든 모델 저장소가 표시됩니다. **Files** 탭으로 이동하면 업로드된 모든 파일을 볼 수 있습니다.

Hub에 파일을 푸시하는 방법에 관한 자세한 내용은 [Hub에 파일 업로드하기](https://hf.co/docs/hub/how-to-upstream) 가이드를 참고하세요.

### Hub 웹 인터페이스

Hub 웹 인터페이스는 코드 없이 모델을 업로드하는 방법입니다.

1. [**New Model**](https://huggingface.co/new)을 선택해 새 저장소를 만듭니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/new_model_repo.png)


모델에 관한 정보를 추가합니다.

- 저장소의 **소유자**를 선택합니다. 자신이나 속해 있는 조직 중 하나일 수 있습니다.
- 모델의 이름을 정합니다. 이 이름은 저장소 이름이 되기도 합니다.
- 모델을 공개할지 비공개로 할지 선택합니다.
- 라이선스를 설정합니다.

2. **Create model**을 클릭해 모델 저장소를 만듭니다.

3. **Files** 탭을 선택하고 **Add file** 버튼을 클릭한 다음 파일을 저장소로 끌어다 놓습니다. 커밋 메시지를 추가하고 **Commit changes to main**을 클릭해 파일을 커밋합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/upload_file.png)


## 모델 카드

[모델 카드](https://hf.co/docs/hub/model-cards#model-cards)는 모델의 성능, 한계, 잠재적 편향, 윤리적 고려 사항을 사용자에게 알려 줍니다. 저장소에 모델 카드를 추가할 것을 강력히 권장합니다!

모델 카드는 저장소의 `README.md` 파일입니다. 이 파일은 다음 방법으로 추가합니다.

- `README.md` 파일을 직접 만들어 업로드하기
- 저장소에서 **Edit model card** 버튼 클릭하기

모델 카드에 포함할 내용의 예는 Llama 3.1 [모델 카드](https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct)를 살펴보세요.

모델 카드의 다른 메타데이터(탄소 배출량, 라이선스, 논문 링크 등)에 관해서는 [모델 카드](https://hf.co/docs/hub/model-cards#model-cards) 가이드에서 자세히 알아보세요.
