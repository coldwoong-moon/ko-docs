<!-- 원문: https://docs.docker.com/reference/cli/docker/model/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model

| 설명 | Docker Model Runner |
| - | - |

## 설명

Docker Model Runner를 사용해 명령줄에서 직접 AI 모델을 실행하고 상호 작용합니다. 자세한 내용은 [문서](../../../../ai/model-runner/index.md)를 참고하세요.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker model bench`](bench.md) | 다양한 동시성 수준에서 모델의 성능 벤치마크 |
| [`docker model context`](context/index.md) | Docker Model Runner 컨텍스트 관리 |
| [`docker model df`](df.md) | Docker Model Runner의 디스크 사용량 표시 |
| [`docker model gateway`](gateway.md) | OpenAI 호환 LLM 게이트웨이 실행 |
| [`docker model inspect`](inspect.md) | 한 모델에 대한 자세한 정보 표시 |
| [`docker model install-runner`](install-runner.md) | Docker Model Runner 설치(Docker Engine 전용) |
| [`docker model launch`](launch.md) | Docker Model Runner를 사용하도록 구성된 앱 실행 |
| [`docker model list`](list.md) | 로컬 환경에 풀한 모델 목록 표시 |
| [`docker model logs`](logs.md) | Docker Model Runner 로그 가져오기 |
| [`docker model package`](package.md) | 모델을 Docker Model OCI 아티팩트로 패키징 |
| [`docker model ps`](ps.md) | 실행 중인 모델 목록 표시 |
| [`docker model pull`](pull.md) | Docker Hub 또는 HuggingFace에서 로컬 환경으로 모델 풀 |
| [`docker model purge`](purge.md) | 모든 모델 제거 |
| [`docker model push`](push.md) | Docker Hub 또는 Hugging Face에 모델 푸시 |
| [`docker model reinstall-runner`](reinstall-runner.md) | Docker Model Runner 재설치(Docker Engine 전용) |
| [`docker model requests`](requests.md) | Docker Model Runner에서 요청+응답 가져오기 |
| [`docker model restart-runner`](restart-runner.md) | Docker Model Runner 재시작(Docker Engine 전용) |
| [`docker model rm`](rm.md) | Docker Hub에서 다운로드한 로컬 모델 제거 |
| [`docker model run`](run.md) | 모델을 실행하고 제출한 프롬프트나 채팅 모드로 상호 작용 |
| [`docker model search`](search.md) | Docker Hub와 HuggingFace에서 모델 검색 |
| [`docker model show`](show.md) | 모델 정보 표시 |
| [`docker model skills`](skills.md) | AI 코딩 어시스턴트용 Docker Model Runner 스킬 설치 |
| [`docker model start-runner`](start-runner.md) | Docker Model Runner 시작(Docker Engine 전용) |
| [`docker model status`](status.md) | Docker Model Runner가 실행 중인지 확인 |
| [`docker model stop-runner`](stop-runner.md) | Docker Model Runner 중지(Docker Engine 전용) |
| [`docker model tag`](tag.md) | 모델에 태그 지정 |
| [`docker model uninstall-runner`](uninstall-runner.md) | Docker Model Runner 제거(Docker Engine 전용) |
| [`docker model unload`](unload.md) | 실행 중인 모델 언로드 |
| [`docker model version`](version.md) | Docker Model Runner 버전 표시 |
