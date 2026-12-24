<!-- 원문: https://docs.ragas.io/en/stable/references/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API 레퍼런스

이 섹션에는 Ragas의 모든 핵심 구성 요소에 대한 자세한 API 문서가 있습니다. 문서는 다음 섹션으로 구성되어 있습니다.

## 핵심 구성 요소

- [프롬프트](prompt.md) - 핵심 프롬프트 관리와 템플릿
- [LLM](llms.md) - 언어 모델 인터페이스와 구성
- [임베딩](embeddings.md) - 임베딩 모델 인터페이스와 유틸리티
- [토크나이저](tokenizers.md) - 텍스트 분할을 위한 토크나이저 인터페이스
- [RunConfig](run_config.md) - 평가 런타임 구성
- [Executor](executor.md) - 평가 실행 엔진
- [캐시](cache.md) - LLM 호출을 위한 캐싱 메커니즘

## 평가

- [스키마](evaluation_schema.md) - 평가용 데이터 구조
- [지표](metrics.md) - 사용할 수 있는 지표와 그 구현
- [evaluate()](evaluate.md) - 주요 평가 함수 API

## 테스트셋 생성

- [스키마](testset_schema.md) - 테스트 데이터용 데이터 구조
- [그래프](graph.md) - 지식 그래프 생성과 관리
- [변환](transforms.md) - 데이터 변환 유틸리티
- [합성기](synthesizers.md) - 테스트 데이터 생성 구성 요소
- [생성](generate.md) - 테스트 데이터 생성 API

## 통합

- [통합](integrations.md) - 외부 도구 통합을 위한 API
