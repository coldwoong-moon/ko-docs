<!-- 원문: https://redis.io/docs/latest/develop/ai/featureform/update-features/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 피처 업데이트하기

계획, 병합, 다시 적용 워크플로로 Redis Feature Form 정의 파일을 반복적으로 개선합니다.

첫 `ff apply` 이후 대부분의 변경은 반복적입니다. 정의 파일을 편집하고, 변경분을 미리 보고, 적용하고, 확인합니다. 전체 적용 방식과 실패 유형은 [피처 정의하고 배포하기](define-and-deploy-features.md)를 참고하세요.

## 일반적인 주기

1. 리소스 정의를 변경합니다.
2. 계획을 실행합니다.
3. 변경 사항을 적용합니다.
4. 결과 그래프 또는 카탈로그 상태를 확인합니다.

먼저 변경 사항을 미리 봅니다.

```bash
ff apply \
  --workspace <workspace-id> \
  --file examples/featureform/docs/resources.py \
  --plan
```

그런 다음 적용합니다.

```bash
ff apply \
  --workspace <workspace-id> \
  --file examples/featureform/docs/resources.py \
  --wait \
  --wait-for finished
```

## `--merge`를 사용해야 하는 경우

파일이 의도적으로 일부만 담고 있고 생략된 리소스를 삭제로 취급해서는 안 될 때 `--merge`를 사용하세요.

## 결과 확인하기

```bash
ff graph workspace stats --workspace <workspace-id>
ff catalog list --workspace <workspace-id>
```
