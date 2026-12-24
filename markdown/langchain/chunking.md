<!-- 원문: https://docs.langchain.com/oss/python/langchain/chunking | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 검색을 위한 문서 청킹

재귀적 분할과 토큰 기반 분할, 구조 인식 청킹과 시맨틱 청킹, 작은 청크에서 큰 문맥으로의 검색, 청크 메타데이터를 포함해 LangChain에서 RAG를 위한 청킹 전략을 선택합니다.

청킹은 원본 문서를 임베딩하고 인덱싱하기 전에 더 작은 조각으로 나눕니다. 청크 경계는 검색기가 반환할 수 있는 것을 결정합니다. 여러 주제가 섞인 청크는 임베딩을 희석하고, 하나의 아이디어를 두 조각으로 나눈 청크는 모델에서 컨텍스트를 숨깁니다. 청킹은 [RAG](https://docs.langchain.com/oss/python/deepagents/retrieval) 품질에 가장 큰 영향을 주는 요인 중 하나이면서, 조정 방법이 가장 분명하지 않은 요인 중 하나입니다.

이 안내서에서는 청킹 전략을 선택하고 조정하는 방법을 다룹니다. 각 분할기의 작동 방식은 [텍스트 분할기 통합](https://docs.langchain.com/oss/python/integrations/splitters)을 참고하세요. 예제는 `docs`가 [Deep Agents를 사용한 RAG](https://docs.langchain.com/oss/python/deepagents/rag)에서 만든 것과 같은, 불러온 [Document](https://reference.langchain.com/python/langchain-core/documents/base/Document) 객체의 리스트라고 가정합니다.

!!! tip

    청킹 선택은 경험적입니다. [LangSmith](https://smith.langchain.com)로 추적하고 점수를 매기세요. [RAG 평가 튜토리얼](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)은 데이터셋에서 검색 품질과 답변 품질을 측정하는 방법을 보여 주므로, 추측하는 대신 전략을 비교할 수 있습니다.

## 청크 크기와 겹침의 균형 맞추기

청크 크기는 정밀도와 컨텍스트 사이의 절충이며 보편적으로 가장 좋은 값은 없습니다. 문서, 임베딩 모델, 예상하는 질문에 따라 달라집니다.

- **작은 청크**는 초점이 분명한 임베딩과 정확한 매칭을 만들지만, 하나의 청크에 모델이 답하는 데 필요한 주변 컨텍스트가 부족할 수 있습니다.
- **큰 청크**는 청크마다 더 많은 컨텍스트를 담지만, 임베딩이 여러 주제를 흐릿하게 섞으므로 매칭하기 더 어렵고 검색된 청크마다 더 많은 토큰을 사용합니다.

청크 겹침은 인접한 청크 사이에 텍스트 일부를 반복해, 경계에서 나뉜 아이디어가 적어도 하나의 청크에는 온전히 나타나게 합니다. 일반적인 시작점은 청크 크기의 10%~20%를 겹치는 것입니다.

| 검색 결과가 | 조정 |
|--------------|--------|
| 답하는 데 필요한 컨텍스트가 부족한 조각을 반환함 | 청크 크기나 겹침 늘리기 |
| 관련 없는 텍스트로 채워진 긴 청크를 반환함 | 청크 크기 줄이기 |
| 관련된 아이디어를 두 청크로 나눔 | 겹침을 늘리거나 구조에 따라 분할하기 |

이를 시작점으로 삼고 [청킹을 평가](#evaluate-your-chunking)해 확인하세요.

## 재귀적 문자 분할로 시작하기

[RecursiveCharacterTextSplitter](https://reference.langchain.com/python/langchain-text-splitters/character/RecursiveCharacterTextSplitter)로 시작하세요. 구분자의 내림차순 목록(문단, 문장, 단어 순)으로 분할하므로, 목표 크기 안에 들어가는 한 의미상 관련된 텍스트를 함께 유지합니다. 일반적인 텍스트에 권장되는 기본값입니다.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,  # target chunk size (characters)
    chunk_overlap=200,  # overlap between adjacent chunks (characters)
)
chunks = splitter.split_documents(docs)
```

## 토큰으로 청크 크기 정하기

문자 수는 실제로 중요한 것을 대신하는 지표입니다. 임베딩 모델에는 토큰 한도가 있고 토큰 단위로 비용을 청구합니다. 토큰으로 청크 크기를 정하면 각 청크가 모델의 한도 안에 있게 되고 비용을 예측할 수 있습니다. 청크가 특정 모델에 맞아야 하거나 토큰 비용을 직접 제어하고 싶을 때 토큰 기반 분할기를 사용하세요.

`RecursiveCharacterTextSplitter.from_tiktoken_encoder`는 재귀적 구분자 전략을 유지하면서 청크 크기를 문자가 아니라 토큰으로 측정합니다.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
    encoding_name="cl100k_base",
    chunk_size=256,  # target chunk size (tokens)
    chunk_overlap=32,  # overlap (tokens)
)
chunks = splitter.split_documents(docs)
```

!!! note

    `cl100k_base` 인코딩은 여러 OpenAI 모델이 사용하는 토크나이저입니다. 다른 제공자는 다르게 토큰화하므로 모델 사이의 토큰 수는 근사치입니다. 정확한 한도가 중요하면 임베딩 모델과 일치하는 인코딩을 선택하세요. 토큰 분할 옵션에 대한 자세한 내용은 [토큰으로 분할하기](https://docs.langchain.com/oss/python/integrations/splitters/split_by_token)를 참고하세요.

## 문서 구조에 따라 분할하기

Markdown, HTML, 소스 코드처럼 문서에 구조가 있으면 그 구조를 따라 분할하세요. 구조적 경계는 관련된 콘텐츠를 함께 유지하고, 구조 자체를 메타데이터로 담을 수 있게 합니다.

Markdown 파일은 헤더로 구성됩니다. [`MarkdownHeaderTextSplitter`](https://docs.langchain.com/oss/python/integrations/splitters/markdown_header_metadata_splitter)는 지정한 헤더에서 분할하고 각 헤더를 청크의 메타데이터에 기록하므로, 나중에 이를 사용해 [검색을 필터링](https://docs.langchain.com/oss/python/integrations/vectorstores#metadata-filtering)할 수 있습니다. 헤더 분할은 절 전체이므로, 절이 목표 청크 크기를 초과할 수 있으면 이어서 크기 기반 분할기를 사용하세요.

```python
from langchain_text_splitters import (
    MarkdownHeaderTextSplitter,
    RecursiveCharacterTextSplitter,
)

headers_to_split_on = [
    ("#", "Header 1"),
    ("##", "Header 2"),
    ("###", "Header 3"),
]
markdown_splitter = MarkdownHeaderTextSplitter(headers_to_split_on)
header_chunks = markdown_splitter.split_text(markdown_text)
# Each chunk's metadata includes the headers that contain it.

size_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
)
chunks = size_splitter.split_documents(header_chunks)
```

`from_language`로 소스 코드를 자체 경계(함수, 클래스, 블록)에 따라 분할합니다.

```python
from langchain_text_splitters import Language, RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter.from_language(
    language=Language.PYTHON,
    chunk_size=500,
    chunk_overlap=0,
)
chunks = splitter.create_documents([source_code])
```

HTML 분할기와 JSON 분할기는 [텍스트 분할기 통합](https://docs.langchain.com/oss/python/integrations/splitters)을 참고하세요.

## 의미에 따라 청킹하기

시맨틱 청킹은 고정된 크기가 아니라 주제가 바뀌는 곳에 경계를 둡니다. 인접한 문장의 임베딩을 비교하고 유사도가 떨어지면 새 청크를 시작하므로, 명확한 구조가 없는 산문에서 더 일관된 청크를 만듭니다. 단점은 비용입니다. 문서를 분할하면서 임베딩하기 때문입니다.

`SemanticChunker`는 유지 관리되지 않는 [`langchain-experimental`](https://pypi.org/project/langchain-experimental/) 패키지에 있습니다. 새 작업에는 재귀적 분할이나 구조 인식 분할을 사용하는 것이 좋습니다. 고정 크기 분할이 아이디어를 가로질러 자르고 구조 인식 분할을 적용할 수 없을 때만 시맨틱 청킹을 고려하고, 결과를 실험적인 것으로 취급하세요.

## 임베딩한 것보다 더 많은 컨텍스트 검색하기

작은 청크는 정확하게 매칭되지만 모델이 답하는 데 필요한 주변 컨텍스트를 빠뜨릴 수 있습니다. 작은 것에서 큰 것으로(small-to-big) 패턴은 두 관심사를 분리합니다. 정확한 매칭을 위해 작은 청크를 임베딩하고 인덱싱한 다음, 매칭된 청크가 들어 있는 더 큰 구절을 모델에 반환합니다.

이를 구현하려면 각 작은 청크의 메타데이터에 부모 구절에 대한 참조를 저장하세요. 검색한 뒤 매칭된 청크 대신 부모 구절을 찾아 반환합니다.

`ParentDocumentRetriever` 헬퍼는 이 패턴을 구현하며 [`langchain-classic`](https://pypi.org/project/langchain-classic/) 패키지에 있습니다.

## 청크에 메타데이터 첨부하기

각 청크의 메타데이터는 검색 시점에 필터링과 인용을 가능하게 합니다. 검색 범위를 지정하고 답변의 출처를 밝힐 수 있도록 출처, 절, 청크의 위치를 담으세요.

각 청크가 원본 문서의 어디에서 시작하는지 기록하려면 `add_start_index=True`를 설정하세요. 원본 `Document`의 메타데이터는 청크로 이어지며, 사용자 지정 필드를 추가할 수 있습니다.

```python
from langchain_text_splitters import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    add_start_index=True,  # record each chunk's start offset in metadata
)
chunks = splitter.split_documents(docs)
# chunks[0].metadata includes "start_index" plus any metadata from the source document.
```

구조 인식 분할기는 각 청크를 포함하는 Markdown 헤더 같은 자체 메타데이터를 추가합니다. 이 필드를 사용해 [검색을 필터링](https://docs.langchain.com/oss/python/integrations/vectorstores#metadata-filtering)하세요.

## 전략 선택하기

전략을 문서 타입에 맞춘 다음, 측정하면서 크기와 겹침을 조정하세요.

| 문서 타입 | 전략 |
|---------------|----------|
| 명확한 구조가 없는 산문 | [재귀적 문자 분할](#start-with-recursive-character-splitting) 또는 [시맨틱 청킹](#chunk-by-meaning) |
| Markdown 또는 HTML | [문서 구조에 따라 분할](#split-on-document-structure)하고 헤더를 메타데이터로 유지 |
| 소스 코드 | [언어 인식 분할](#split-on-document-structure) |
| 주변 컨텍스트가 필요한 매칭 | [임베딩한 것보다 더 많은 컨텍스트 검색하기](#retrieve-more-context-than-you-embed) |
| 엄격한 모델 토큰 한도나 비용 제약 | [토큰으로 청크 크기 정하기](#size-chunks-by-tokens) |

## 청킹 평가하기

추상적으로 올바른 청킹 전략은 없습니다. 쿼리에 알맞은 컨텍스트를 검색하는 전략이 올바른 전략입니다. 청크 크기, 겹침, 전략을 바꿔 다시 인덱싱한 다음, 고정된 데이터셋에서 검색 품질과 답변 품질을 비교하세요. 데이터셋과 평가자를 설정하는 방법은 [RAG 애플리케이션 평가하기](https://docs.langchain.com/langsmith/evaluate-rag-tutorial)를 참고하세요.

## 함께 보기

- [검색](https://docs.langchain.com/oss/python/deepagents/retrieval): 개념과 RAG 아키텍처
- [검색 품질 개선하기](retrieval-optimization.md): 메타데이터 필터, 하이브리드 검색, MMR, 재순위화
- [Deep Agents를 사용한 RAG](https://docs.langchain.com/oss/python/deepagents/rag): 문서 불러오기, 인덱싱, 쿼리
- [텍스트 분할기 통합](https://docs.langchain.com/oss/python/integrations/splitters): 분할기의 전체 카탈로그
- [RAG 애플리케이션 평가하기](https://docs.langchain.com/langsmith/evaluate-rag-tutorial): 검색 품질과 답변 품질 측정
