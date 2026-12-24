<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/reference/environment_variables | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 환경 변수

불리언 변수는 대소문자에 관계없이 `1`, `on`, `yes`, `true`를 받습니다. 설정하지 않은 경우를 포함해 그 밖의 값은 모두 거짓입니다.

이 변수들은 대부분 Transformers를 임포트할 때 한 번 읽습니다. Python을 시작하기 전에 셸에서 설정하거나, 임포트하기 전에 [os.environ](https://docs.python.org/3/library/os.html#os.environ)으로 설정하세요. 이후에 바꾸어도 효과가 없습니다.

```bash
TRANSFORMERS_VERBOSITY=info python run.py
```

캐싱과 Hub 접근은 `HF_HOME`과 `HF_HUB_OFFLINE`처럼 [huggingface_hub](https://huggingface.co/docs/huggingface_hub/package_reference/environment_variables)가 소유한 `HF_*` 변수로 설정합니다. 오프라인 워크플로는 [설치](../installation.md#offline-mode)를 참고하세요.

## 로깅

Transformers는 `warning` 수준으로 로깅합니다. [로깅](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging) 문서에서는 [`logging.set_verbosity`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/logging#transformers.logging.set_verbosity)를 포함해 이에 해당하는 Python API를 설명합니다.

| 변수 | 값 | 설명 |
|---|---|---|
| `TRANSFORMERS_VERBOSITY` | `detail`, `debug`, `info`, `warning`, `error`, `critical` | 라이브러리 로그 수준. `detail`은 `debug`와 같지만 각 메시지에 파일 이름과 줄 번호를 추가합니다. 인식할 수 없는 값이면 경고하고 `warning`으로 폴백합니다. |
| `TRANSFORMERS_NO_ADVISORY_WARNINGS` | 불리언 | 문제를 나타내지 않는 모범 사례 힌트인 권고 경고를 표시하지 않습니다. |

## 모델 불러오기

체크포인트 샤드는 기본적으로 병렬로 불러옵니다.

| 변수 | 값 | 설명 |
|---|---|---|
| `HF_DEACTIVATE_ASYNC_LOAD` | 불리언 | 스레드 풀 대신 메인 스레드에서 샤드를 불러옵니다. 더 느리지만 최대 메모리를 추론하기 쉽습니다. `device_map`이 디스크로 오프로드하거나 즉석에서 양자화할 때는 이미 순차적으로 불러오므로, 그렇지 않으면 병렬로 불러왔을 경우에만 영향을 줍니다. |
| `DISABLE_SAFETENSORS_CONVERSION` | 불리언 | PyTorch `.bin` 가중치만 제공하는 저장소의 safetensors 버전을 Transformers가 Hub 변환 봇에 요청하지 않게 합니다. 이 요청으로 지연 시간과 네트워크 불안정성이 늘어나는 CI에서 설정할 만합니다. |

## 커널과 백엔드

[kernels](https://github.com/huggingface/kernels)가 설치되어 있고 하드웨어가 지원하면 최적화된 커널을 Hub에서 내려받습니다. 수치 차이나 충돌의 원인을 분리하려면 비활성화하세요.

| 변수 | 값 | 설명 |
|---|---|---|
| `USE_HUB_KERNELS` | 불리언, 기본적으로 활성화 | 참조 구현으로 폴백하려면 거짓 값으로 설정합니다. |
| `TRANSFORMERS_DISABLE_DEEPGEMM_LINEAR` | `1` | 세분화된 FP8 양자화의 FP8 선형 레이어에 DeepGEMM 대신 Triton 폴백을 강제합니다. |
| `TRANSFORMERS_DISABLE_TORCH_CHECK` | `1` | 임포트할 때 최소 PyTorch 버전 확인을 건너뜁니다. |
| `TRANSFORMERS_SDPA_FORCE_GQA` | `1` | PyTorch SDPA가 그룹 쿼리 어텐션에 `enable_gqa=True`를 사용하도록 강제합니다. 그렇지 않으면 Transformers가 `enable_gqa=True` 설정과 키/값 헤드 반복 중에서 선택합니다. |

!!! warning

    `TRANSFORMERS_DISABLE_TORCH_CHECK`는 동작을 바꾸는 것이 아니라 보호 장치를 제거합니다. 지원되지 않는 PyTorch 버전에서는 명확한 메시지 대신 임포트 오류가 발생하거나 아무 알림 없이 잘못된 결과가 나옵니다.
