<!-- 원문: https://docs.docker.com/reference/cli/docker/model/bench/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model bench

| 설명 | 다양한 동시성 수준에서 모델의 성능 벤치마크 |
| - | - |
| **사용법** | `docker model bench MODEL` |

## 설명

다양한 동시성 수준에서 초당 토큰 수를 표시하며 모델의 성능을 벤치마크합니다.

이 명령은 기본적으로 1, 2, 4, 8개의 동시 요청으로 일련의 벤치마크를 실행하고, 모델이 생성할 수 있는 초당 토큰 수(TPS)를 측정합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--concurrency` | `[1,2,4,8]` | 테스트할 동시성 수준 |
| `--duration` | `30s` | 각 동시성 테스트를 실행할 시간 |
| `--json` |  | 결과를 JSON 형식으로 출력 |
| `--prompt` | `Write a comprehensive 100 word summary on whales and their impact on society.` | 벤치마크에 사용할 프롬프트 |
| `--timeout` | `5m0s` | 각 개별 요청의 타임아웃 |
