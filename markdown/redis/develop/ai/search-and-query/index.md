<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Search

Redis Search로 Redis 데이터를 검색하고 쿼리하기

Redis Search는 다음과 같은 검색 및 쿼리 기능으로 향상된 Redis 경험을 제공합니다.

- 풍부한 쿼리 언어
- JSON 및 해시 문서의 증분 인덱싱
- 벡터 검색
- 전문 검색
- 지리 공간 쿼리
- 집계

전체 기능 목록은 [레퍼런스 문서](advanced-concepts/index.md)에서 볼 수 있습니다.

Redis Search 기능을 사용하면 Redis를 다음과 같은 용도로 쓸 수 있습니다.

- 문서 데이터베이스
- 벡터 데이터베이스
- 보조 인덱스
- 검색 엔진

시작하기 위한 다음 단계는 아래와 같습니다.

1. [빠른 시작 안내](../../get-started/search-tutorial/index.md)를 따라 처음으로 직접 사용해 보세요.
1. [인덱스를 만드는 방법](indexing/index.md)을 알아보세요.
1. [데이터를 쿼리하는 방법](query/index.md)을 알아보세요.
1. [Redis Insight를 설치](https://redis.io/docs/latest/operate/redisinsight/)하고 Redis 데이터베이스에 연결한 다음, [Redis Copilot](https://redis.io/docs/latest/develop/tools/insight/#redis-copilot)을 사용하여 간단하고 평범한 언어의 프롬프트로 자신의 데이터에 복잡한 쿼리를 실행하는 방법을 배워 보세요.
1. [AI 에이전트 빌더](https://redis.io/docs/latest/develop/ai/agent-builder/)를 열고 **Knowledge Assistant** 템플릿을 선택하여 Redis 벡터 검색을 기반으로 동작하는 RAG 에이전트를 생성하세요.

!!! tip "팁"

    실제 워크플로에서 사용되는 Redis 벡터 검색을 살펴보세요. [Redis Repo Memory](https://github.com/marketplace/actions/redis-repo-memory)는 모든 풀 리퀘스트에 관련된 과거 PR, 이슈, 커밋을 보여 주는 GitHub Action입니다. 어떤 저장소에든 몇 분 안에 추가할 수 있습니다.

## Redis Search 활성화하기

Redis Search는 Redis Open Source, Redis Software, Redis Cloud에서 사용할 수 있습니다.
전체 설치 방법은
[Redis Open Source 설치](../../../operate/oss_and_stack/install/install-stack/index.md) 또는
[Redis Software 설치](https://redis.io/docs/latest/operate/rs/installing-upgrading/install/)를
참고하세요.

!!! note "사용해 보기"

    [Redis 플레이그라운드](https://redis.io/try/sandbox)에서 Redis Search를 대화형으로 실험해 보세요. 설치가 필요 없습니다.

## 라이선스와 소스 코드

Redis의 Redis Search 기능은 Source Available License 2.0(RSALv2), Server Side Public License v1(SSPLv1) 또는 GNU Affero General Public License version 3(AGPLv3)에 따라 사용할 수 있습니다. 자세한 내용은 [라이선스 파일](https://raw.githubusercontent.com/RediSearch/RediSearch/master/LICENSE.txt)을 읽어 보세요. 소스 코드와 [자세한 릴리스 노트](https://github.com/RediSearch/RediSearch/releases)는 [GitHub](https://github.com/RediSearch/RediSearch)에서 볼 수 있습니다.

질문이 있나요? [RediSearch 포럼](https://forum.redis.com/c/modules/redisearch/)에서 자유롭게 물어보세요.
