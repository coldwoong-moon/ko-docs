<!-- 원문: https://docs.docker.com/reference/cli/docker/model/run/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker model run

| 설명 | 모델을 실행하고 제출한 프롬프트나 채팅 모드로 상호 작용 |
| - | - |
| **사용법** | `docker model run MODEL [PROMPT]` |

## 설명

모델을 실행하면 Docker는 Docker Desktop을 통해 Model Runner가 호스팅하는 추론 서버 API 엔드포인트를 호출합니다. 모델은 다른 모델이 요청되거나 미리 정의된 비활성 타임아웃(현재 5분)에 도달할 때까지 메모리에 유지됩니다.

호스트 프로세스나 컨테이너 안에서 특정 모델과 상호 작용하기 전에 docker model run을 사용할 필요는 없습니다. 요청된 모델을 이미 풀해 로컬에서 사용할 수 있다면 Model Runner가 필요할 때 투명하게 로드합니다.

**Models** 탭에서 모델을 선택하면 Docker Desktop Dashboard에서 채팅 모드를 사용할 수도 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--color` | `no` | 색상 출력 사용(auto\|yes\|no) |
| `--debug` |  | 디버그 로깅 활성화 |
| `-d, --detach` |  | 상호 작용 없이 백그라운드에서 모델 로드 |
| `--openaiurl` |  | 채팅할 OpenAI 호환 API 엔드포인트 URL |
| `--websearch` |  | 채팅 중 웹 검색 도구 활성화 |

## 예제

### 일회성 프롬프트

```console
docker model run ai/smollm2 "Hi"
```

출력:

```console
Hello! How can I assist you today?
```

### 대화형 채팅

```console
docker model run ai/smollm2
```

출력:

```console
> Hi
Hi there! It's SmolLM, AI assistant. How can I help you today?
> /bye
```

### 모델 미리 로드하기

```console
docker model run --detach ai/smollm2
```

다음은 상호 작용 없이 모델을 메모리에 로드하여 이후 요청에서 최대 성능을 보장합니다.
