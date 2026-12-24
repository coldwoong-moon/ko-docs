<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/perplexity | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 고정 길이 모델의 퍼플렉시티

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/perplexity.ipynb)

퍼플렉시티(PPL)는 언어 모델을 평가하는 가장 일반적인 지표 중 하나입니다. 자세히 살펴보기 전에, 이 지표는 특히 고전적인 언어 모델(자기회귀 언어 모델 또는 인과적 언어 모델이라고도 함)에 적용되며 BERT 같은 마스크드 언어 모델에는 잘 정의되지 않는다는 점에 유의해야 합니다.

퍼플렉시티는 시퀀스의 평균 음의 로그 가능도에 지수를 취한 값으로 정의됩니다. 토큰화된 시퀀스 $X = (x_0, x_1, \dots, x_t)$가 있으면 $X$의 퍼플렉시티는 다음과 같습니다.

$$ \text{PPL}(X) = \exp\left\{ -\frac{1}{t}\sum_i^t \log p_\theta (x_i|x_{<i})  \right\} $$

여기에서 $\log p_\theta (x_i|x_{<i})$는 모델에 따라 앞선 토큰 $x_{<i}$를 조건으로 한 i번째 토큰의 로그 가능도입니다. 직관적으로는 말뭉치에서 지정된 토큰의 집합을 모델이 얼마나 균일하게 예측하는지 평가하는 것으로 생각할 수 있습니다. 중요한 점은 토큰화 과정이 모델의 퍼플렉시티에 직접 영향을 주므로 서로 다른 모델을 비교할 때 항상 이를 고려해야 한다는 것입니다.

이는 데이터와 모델 예측 사이의 교차 엔트로피에 지수를 취한 것과도 같습니다. 퍼플렉시티와 문자당 비트 수(BPC) 및 데이터 압축의 관계를 더 직관적으로 이해하려면 이 [The Gradient의 훌륭한 블로그 글](https://thegradient.pub/understanding-evaluation-metrics-for-language-models/)을 확인하세요.

## 고정 길이 모델로 PPL 계산하기

모델의 컨텍스트 크기에 제한이 없다면, 아래와 같이 시퀀스를 자기회귀적으로 분해하고 단계마다 앞선 전체 하위 시퀀스를 조건으로 해서 모델의 퍼플렉시티를 평가할 것입니다.

![Full decomposition of a sequence with unlimited context length](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/ppl_full.gif)

하지만 근사 모델을 다룰 때는 일반적으로 모델이 처리할 수 있는 토큰 수에 제약이 있습니다. 예를 들어 가장 큰 버전의 [GPT-2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/gpt2)는 길이가 1024토큰으로 고정되어 있으므로 $t$가 1024보다 크면 $p_\theta(x_t|x_{<t})$를 직접 계산할 수 없습니다.

대신 시퀀스를 보통 모델의 최대 입력 크기와 같은 하위 시퀀스로 나눕니다. 모델의 최대 입력 크기가 $k$이면, 전체 컨텍스트가 아니라 앞선 $k-1$개의 토큰만 조건으로 해서 토큰 $x_t$의 가능도를 근사합니다. 시퀀스에 대한 모델의 퍼플렉시티를 평가할 때, 솔깃하지만 최적이 아닌 방법은 시퀀스를 서로 겹치지 않는 청크로 나누고 각 구간의 분해된 로그 가능도를 독립적으로 더하는 것입니다.

![Suboptimal PPL not taking advantage of full available context](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/ppl_chunked.gif)

각 구간의 퍼플렉시티를 순전파 한 번으로 계산할 수 있어 빠르지만, 완전히 분해된 퍼플렉시티의 근사로는 좋지 않으며 대부분의 예측 단계에서 모델의 컨텍스트가 적으므로 일반적으로 PPL이 더 높게(나쁘게) 나옵니다.

대신 고정 길이 모델의 PPL은 슬라이딩 윈도우 전략으로 평가해야 합니다. 이는 각 예측을 할 때 모델이 더 많은 컨텍스트를 갖도록 컨텍스트 윈도우를 반복해서 미는 방식입니다.

![Sliding window PPL taking advantage of all available context](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/ppl_sliding.gif)

이는 시퀀스 확률의 실제 분해에 더 가까운 근사이며 일반적으로 더 유리한 점수를 냅니다. 단점은 말뭉치의 토큰마다 별도의 순전파가 필요하다는 것입니다. 실용적으로 좋은 절충안은 한 번에 1토큰씩 미는 대신 더 큰 보폭으로 컨텍스트를 옮기는 스트라이드 슬라이딩 윈도우를 사용하는 것입니다. 이렇게 하면 단계마다 모델에 큰 컨텍스트를 제공해 예측하게 하면서도 계산을 훨씬 빠르게 진행할 수 있습니다.

## 예제: 🤗 Transformers에서 GPT-2로 퍼플렉시티 계산하기

GPT-2로 이 과정을 보여 드리겠습니다.

```python
from transformers import GPT2LMHeadModel, GPT2TokenizerFast
from accelerate import Accelerator

device = Accelerator().device
model_id = "openai-community/gpt2-large"
model = GPT2LMHeadModel.from_pretrained(model_id).to(device)
tokenizer = GPT2TokenizerFast.from_pretrained(model_id)
```

WikiText-2 데이터세트를 불러오고 몇 가지 슬라이딩 윈도우 전략으로 퍼플렉시티를 평가합니다. 이 데이터세트는 작고 전체에 대해 순전파를 한 번만 수행하므로, 데이터세트 전체를 메모리에 불러와 인코딩하면 됩니다.

```python
from datasets import load_dataset

test = load_dataset("Salesforce/wikitext", "wikitext-2-raw-v1", split="test")
encodings = tokenizer("\n\n".join(test["text"]), return_tensors="pt")
```

🤗 Transformers에서는 모델에 `input_ids`를 `labels`로 전달하기만 하면 각 토큰의 평균 음의 로그 가능도가 손실로 반환됩니다. 하지만 슬라이딩 윈도우 방식에서는 반복마다 모델에 전달하는 토큰이 겹칩니다. 컨텍스트로만 다루는 토큰의 로그 가능도는 손실에 포함하지 않아야 하므로, 이 타깃을 `-100`으로 설정해 무시되게 할 수 있습니다. 다음은 스트라이드 `512`로 이를 수행하는 예입니다. 즉 모델은 어떤 토큰의 조건부 가능도를 계산하든 최소 512토큰의 컨텍스트를 갖습니다(조건으로 사용할 수 있는 앞선 토큰이 512개 있는 경우).

```python
import torch
from tqdm import tqdm

max_length = model.config.n_positions
stride = 512
seq_len = encodings.input_ids.size(1)

nll_sum = 0.0
n_tokens = 0
prev_end_loc = 0
for begin_loc in tqdm(range(0, seq_len, stride)):
    end_loc = min(begin_loc + max_length, seq_len)
    trg_len = end_loc - prev_end_loc  # may be different from stride on last loop
    input_ids = encodings.input_ids[:, begin_loc:end_loc].to(device)
    target_ids = input_ids.clone()
    target_ids[:, :-trg_len] = -100

    with torch.no_grad():
        outputs = model(input_ids, labels=target_ids)

        # loss is calculated using CrossEntropyLoss which averages over valid labels
        # N.B. the model only calculates loss over trg_len - 1 labels, because it internally shifts the labels
        # to the left by 1.
        neg_log_likelihood = outputs.loss

    # Accumulate the total negative log-likelihood and the total number of tokens
    num_valid_tokens = (target_ids != -100).sum().item()  # number of valid tokens in target_ids
    batch_size = target_ids.size(0)
    num_loss_tokens = num_valid_tokens - batch_size  # subtract batch_size due to internal label shift
    nll_sum += neg_log_likelihood * num_loss_tokens
    n_tokens += num_loss_tokens

    prev_end_loc = end_loc
    if end_loc == seq_len:
        break

avg_nll = nll_sum / n_tokens  # average negative log-likelihood per token
ppl = torch.exp(avg_nll)
```

스트라이드 길이를 최대 입력 길이와 같게 해서 실행하면 위에서 설명한, 슬라이딩 윈도우를 사용하지 않는 최적이 아닌 전략과 같습니다. 스트라이드가 작을수록 모델이 각 예측에서 더 많은 컨텍스트를 갖게 되고, 보고되는 퍼플렉시티도 일반적으로 더 좋아집니다.

위 코드를 `stride = 1024`, 즉 겹침 없이 실행하면 결과 PPL은 `19.44`이며, 이는 GPT-2 논문에서 보고한 `19.93`과 거의 같습니다. `stride = 512`를 사용해 스트라이드 윈도우 전략을 적용하면 `16.44`로 떨어집니다. 이는 더 유리한 점수일 뿐만 아니라 시퀀스 가능도의 실제 자기회귀 분해에 더 가까운 방식으로 계산한 값입니다.
