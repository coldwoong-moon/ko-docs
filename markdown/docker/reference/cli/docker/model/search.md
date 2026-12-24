<!-- 원문: https://docs.docker.com/reference/cli/docker/model/search/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model search

| 설명 | Docker Hub와 HuggingFace에서 모델 검색 |
| - | - |
| **사용법** | `docker model search [OPTIONS] [TERM]` |

## 설명

Docker Hub(ai/ 네임스페이스)와 HuggingFace에서 모델을 검색합니다.

검색어를 제공하지 않으면 사용 가능한 모든 모델을 나열합니다. 검색어를 제공하면 이름/설명으로 모델을 필터링합니다.

예:
docker model search                       # Docker Hub에서 사용 가능한 모델 나열
docker model search llama                 # "llama"가 포함된 모델 검색
docker model search --source=all          # Docker Hub와 HuggingFace 모두 검색
docker model search --source=huggingface  # HuggingFace만 검색
docker model search --limit=50 phi        # 사용자 지정 제한으로 검색
docker model search --json llama          # JSON으로 출력

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--json` |  | 결과를 JSON으로 출력 |
| `-n, --limit` | `32` | 표시할 최대 결과 수 |
| `--source` | `all` | 검색할 소스: all, dockerhub, huggingface |
