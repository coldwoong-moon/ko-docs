<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토크나이저

토크나이저는 모델의 입력을 준비하는 일을 맡습니다. 라이브러리에는 모든 모델의 토크나이저가 들어 있습니다. 대부분의 토크나이저는 두 가지 형태로 제공됩니다. 하나는 완전한 Python 구현이고, 다른 하나는 Rust 라이브러리 [🤗 Tokenizers](https://github.com/huggingface/tokenizers)를 기반으로 한 "Fast" 구현입니다. "Fast" 구현은 다음을 제공합니다.

1. 특히 배치 토큰화를 할 때 상당한 속도 향상
2. 원래 문자열(문자와 단어)과 토큰 공간 사이를 매핑하는 추가 메서드(예: 주어진 문자를 포함하는 토큰의 인덱스나 주어진 토큰에 해당하는 문자 범위 가져오기)

기본 클래스 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)와 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 문자열 입력을 모델 입력으로 인코딩하고(아래 참고), 로컬 파일이나 디렉터리 또는 (HuggingFace의 AWS S3 저장소에서 내려받는) 라이브러리가 제공하는 사전 학습된 토크나이저로부터 Python 및 "Fast" 토크나이저를 인스턴스화하고 저장하는 공통 메서드를 구현합니다. 둘 다 공통 메서드를 담고 있는 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)에 의존합니다.

따라서 [`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)와 [`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 모든 토크나이저를 사용하기 위한 주요 메서드를 구현합니다.

- 토큰화(문자열을 하위 단어 토큰 문자열로 분할), 토큰 문자열과 ID 사이의 상호 변환, 인코딩/디코딩(즉 토큰화하고 정수로 변환)
- 기반 구조(BPE, SentencePiece 등)와 무관한 방식으로 어휘에 새 토큰 추가
- 특수 토큰(마스크, 문장 시작 등) 관리: 특수 토큰을 추가하고, 쉽게 접근할 수 있도록 토크나이저의 어트리뷰트에 할당하고, 토큰화 중에 분할되지 않도록 보장

[`decode`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.decode)는 단일 ID 시퀀스 또는 시퀀스의 배치를 받습니다. [`batch_decode`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.batch_decode)는 하위 호환성을 위해 유지되며 배치를 기대합니다. 빈 배치는 빈 리스트를 반환하고, 단일 시퀀스를 전달하는 것은 사용 중단되었으므로 대신 `decode`를 사용하세요.

[`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)은 [`PreTrainedTokenizerBase`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase)의 인코딩 메서드(`__call__`, `encode_plus`, `batch_encode_plus`)의 출력을 담으며, Python 딕셔너리에서 파생되었습니다. 토크나이저가 순수 Python 토크나이저이면 이 클래스는 표준 Python 딕셔너리처럼 동작하고, 이 메서드들이 계산한 여러 모델 입력(`input_ids`, `attention_mask` 등)을 담습니다. 토크나이저가 "Fast" 토크나이저이면(즉 HuggingFace [tokenizers 라이브러리](https://github.com/huggingface/tokenizers)를 기반으로 하면), 이 클래스는 원래 문자열(문자와 단어)과 토큰 공간 사이를 매핑하는 데 사용할 수 있는 여러 고급 정렬 메서드(예: 주어진 문자를 포함하는 토큰의 인덱스나 주어진 토큰에 해당하는 문자 범위 가져오기)를 추가로 제공합니다.

## 멀티모달 토크나이저

이와 별도로 각 토크나이저는 "멀티모달" 토크나이저가 될 수 있습니다. 이는 토크나이저가 쉽게 접근할 수 있도록 관련된 모든 특수 토큰을 토크나이저 어트리뷰트로 가지고 있다는 뜻입니다. 예를 들어 LLaVA 같은 비전 언어 모델에서 토크나이저를 불러오면, `tokenizer.image_token_id`에 접근해 자리표시자로 사용되는 특수 이미지 토큰을 얻을 수 있습니다.

어떤 유형의 토크나이저에서든 추가 특수 토큰을 활성화하려면 다음 줄을 추가하고 토크나이저를 저장해야 합니다. 추가 특수 토큰은 모달리티와 관련될 필요가 없으며, 모델이 자주 접근해야 하는 무엇이든 될 수 있습니다. 아래 코드에서 `output_dir`의 토크나이저는 특수 토큰 세 개에 추가로 직접 접근할 수 있습니다.

```python
vision_tokenizer = AutoTokenizer.from_pretrained(
    "llava-hf/llava-1.5-7b-hf",
    extra_special_tokens={"image_token": "<image>", "boi_token": "<image_start>", "eoi_token": "<image_end>"}
)
print(vision_tokenizer.image_token, vision_tokenizer.image_token_id)
("<image>", 32000)
```

## PreTrainedTokenizer

[`PreTrainedTokenizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer)

## PreTrainedTokenizerFast

[`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)는 [tokenizers](https://huggingface.co/docs/tokenizers) 라이브러리에 의존합니다. 🤗 tokenizers 라이브러리에서 얻은 토크나이저는 🤗 transformers로 아주 간단하게 불러올 수 있습니다. 방법은 [🤗 tokenizers의 토크나이저 사용하기](../fast_tokenizers.md) 페이지를 참고하세요.

[`PreTrainedTokenizerFast`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizerFast)

## PythonBackend

[`PythonBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PythonBackend)

## TokenizersBackend

[`TokenizersBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.TokenizersBackend)

## SentencePieceBackend

[`SentencePieceBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.SentencePieceBackend)

## BatchEncoding

[`BatchEncoding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.BatchEncoding)
