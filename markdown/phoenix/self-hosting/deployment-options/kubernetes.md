<!-- 원문: https://arize.com/docs/phoenix/self-hosting/deployment-options/kubernetes | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Kubernetes (kustomize)

kustomize를 사용해 PostgreSQL과 함께 Phoenix를 Kubernetes에 배포할 수 있습니다.

## 사전 요구 사항

`kubectl`로 접근할 수 있는 동작 중인 Kubernetes 클러스터가 있어야 합니다.

## Kustomize로 PostgreSQL 배포하기

kustomize 배포는 PostgreSQL을 데이터베이스 백엔드로 사용합니다. 프로덕션 배포에 권장되는 방식입니다.

Arize-Phoenix 저장소를 복제하세요.

```bash
git clone https://github.com/Arize-ai/phoenix.git
```

저장소 루트에서 kustomize 설정을 적용하세요.

```csharp
kubectl apply -k kustomize/base
```

그러면 다음이 배포됩니다.

* PostgreSQL을 사용하도록 설정된 Phoenix 애플리케이션

* 영구 저장소가 있는 PostgreSQL 데이터베이스
