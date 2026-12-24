<!-- 원문: https://docs.docker.com/reference/cli/docker/dhi/attestation/get/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker dhi attestation get

| 설명 | Docker Hardened Image의 증명 가져오기 |
| - | - |
| **사용법** | `docker dhi attestation get <image> <digest>` |

## 설명

Docker Hardened Image에 첨부된 증명(attestation)을 가져옵니다.

증명 리퍼러에서 추출한 in-toto 문(statement)을 반환합니다. 가져올 증명을 선택하려면 리퍼러 다이제스트를 제공해야 합니다. 사용 가능한 증명 다이제스트를 찾으려면 'docker dhi attestation list'를 사용합니다.

이미지는 다음과 같이 지정할 수 있습니다.

- name:tag(예: nginx:1.27)
- namespace/name:tag(예: dhi/nginx:1.27)
- name@sha256:digest(예: nginx@sha256:abc123...)

예는 다음과 같습니다.

# 리퍼러 다이제스트로 증명 가져오기

docker dhi attestation get dhi/nginx:1.27 sha256:abc123...

# 증명을 파일로 저장하기

docker dhi attestation get dhi/nginx:1.27 sha256:abc123... -o provenance.json

# jq를 사용해 predicate만 추출하기

docker dhi attestation get dhi/nginx:1.27 sha256:abc123... | jq .predicate

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `-o, --output` |  | 표준 출력 대신 파일에 출력 쓰기 |
