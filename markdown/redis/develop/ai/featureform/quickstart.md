<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/quickstart/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis Feature Form 빠른 시작

공급자를 등록하고, 피처를 정의하고, Redis에 구체화하고, 제공합니다.

Redis Feature Form은 머신러닝 피처를 정의하고, 배포하고, 제공하기 위한 피처 플랫폼이며, Redis가 추론 시점의 저지연 온라인 저장소 역할을 합니다. 이 빠른 시작에서는 사용자 환경에 Feature Form이 올바르게 설정되었는지 확인하기 위해 공급자 등록, 정의 파일 적용, 결과 다시 읽기로 이어지는 하나의 워크플로를 처음부터 끝까지 다룹니다.

## 시작하기 전에

시작하기 전에 다음이 필요합니다.

- 내구성 있는 상태를 갖추고 실행 중인 [Feature Form 배포](https://redis.io/docs/latest/operate/featureform/deploy/)
- 기존 [워크스페이스](manage-workspace.md)
- `ff`를 위한 동작하는 [인증 경로](https://redis.io/docs/latest/operate/featureform/configure-auth/)
- 오프라인 저장소와 온라인 저장소 [공급자](https://redis.io/docs/latest/develop/ai/featureform/register-providers/)로 사용할, 접근 가능한 Postgres 및 Redis 엔드포인트
- 빠른 시작 정의 파일과 일치하는, 로드된 샘플 데이터

## `ff` CLI 설치하기

Feature Form CLI는 PyPI에서 `redis-featureform` 패키지로 제공됩니다. **`pip install featureform`을 실행하지 마세요**. 이는 관련 없는 업스트림 프로젝트입니다. 가상 환경에 설치하세요.

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install redis-featureform
ff --help
```

## 1. ID와 워크스페이스 접근 권한 확인하기

아직 로그인하지 않았다면 `ff auth login`으로 로그인하세요. 그런 다음 다음을 실행하세요.

```bash
ff rbac whoami
ff workspace get --name <workspace-name>
```

이후 명령에서 반환된 워크스페이스 ID를 사용하세요.

## 2. 내장 `env` 비밀 공급자 확인하기

```bash
ff secret-provider list --workspace <workspace-id>
```

공급자가 `env:VAR_NAME`과 같은 비밀 참조를 사용하는 경우, 비밀 정보를 해석하는 런타임 환경에 `VAR_NAME`이 존재하는지 확인하세요.

## 3. 공급자 등록하기

리소스를 적용하기 전에 오프라인 공급자와 온라인 공급자를 등록하는 단계는 [공급자 등록하기](https://redis.io/docs/latest/develop/ai/featureform/register-providers/)를 참고하세요.

## 4. 정의 파일 검토하기

적용할 Python 정의 파일을 열고 워크스페이스에 필요한 리소스를 선언하는지 확인하세요. 표준 형태는 [일반적인 파일 구조](define-and-deploy-features.md#typical-file-structure)를 참고하세요.

## 5. 파일 적용하기

```bash
ff apply \
  --workspace <workspace-id> \
  --file path/to/your/definitions.py \
  --wait \
  --wait-for finished
```

먼저 모의 실행을 하려면 다음과 같이 합니다.

```bash
ff apply \
  --workspace <workspace-id> \
  --file path/to/your/definitions.py \
  --plan
```

## 6. 결과 검사하기

```bash
ff graph workspace stats --workspace <workspace-id>
ff graph feature list --workspace <workspace-id>
ff catalog list --workspace <workspace-id>
```

예상한 그래프 항목과 함께, 적용된 리소스가 만든 카탈로그 위치가 표시되어야 합니다.

## 7. 구체화된 데이터 쿼리하기

적용된 그래프의 데이터셋, 학습 세트 또는 피처 뷰에서 샘플링된 행을 읽으세요. 6단계의 `ff graph feature list` 또는 `ff catalog list` 출력에 있는 리소스 이름을 사용하세요.

```bash
ff dataframe query <resource-name> \
  --workspace <workspace-id> \
  --kind dataset \
  --limit 5 \
  --insecure
```

플래그와 지원되는 종류의 전체 목록은 [데이터 쿼리하기](query-data.md)를 참고하세요.

## 다음 단계

- 추론 시점에 그래프의 피처 뷰에서 [피처를 제공하세요](serve-features.md).
- [피처를 업데이트하여](update-features.md) 이미 적용한 정의 파일을 반복적으로 개선하세요.
