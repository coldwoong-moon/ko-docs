<!-- 원문: https://docs.docker.com/ai/gordon/faq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Gordon 요금제 변경 FAQ

## 요금제 변경 정보

### 무엇이 바뀌나요?

Docker는 Gordon Plus, Max, Ultra 유료 요금제를 종료합니다. Gordon은 Docker에 관한 질문에 답하고 막힌 문제를 해결하도록 돕는 무료 도우미로 Docker Desktop에 계속 남습니다. 유료 요금제가 종료된 후에는 모든 계정에 하나의 표준 사용량 한도가 적용됩니다.

### 언제 시행되나요?

유료 요금제의 신규 구매는 2026년 11월 30일에 중단됩니다. 기존 유료 요금제는 2027년 5월 31일에 종료될 때까지 변경 없이 유지됩니다.

### Docker가 이렇게 하는 이유는 무엇인가요?

Docker는 Gordon을 Docker 제품 사용과 문제 해결을 돕는 데 집중시키고, 별도의 유료 요금제를 종료합니다.

## 유료 구독자인 경우

### 해야 할 일이 있나요?

아니요. 요금제는 2027년 5월 31일까지 활성 상태로 유지됩니다. 그날 계정이 이용 중단 없이 자동으로 무료 도우미로 전환됩니다.

### 2027년 5월 31일 이후에 요금이 청구되나요?

아니요. 요금제는 종료된 후 갱신되지 않으며 종료일 이후에는 요금이 청구되지 않습니다.

### 한도가 바뀌나요?

2027년 5월 31일까지는 한도가 바뀌지 않습니다. 그 이후에는 모든 계정에 표준 사용량 한도가 적용됩니다. [Gordon 사용량 한도](usage-limits.md)를 참고하세요.

### 요금제가 종료되기 전에 알림을 받나요?

예. Docker는 유료 구독자에게 변경 사항에 관한 이메일을 보냅니다. 2027년 5월 31일에 계정이 무료 도우미로 전환되면 새 한도를 확인하는 이메일을 보냅니다.

## Gordon을 무료로 사용하는 경우

### 무엇이 달라지나요?

Gordon은 계속 무료로 사용할 수 있습니다. 유료 등급이 없어지고 표준 [사용량 한도](usage-limits.md)가 적용되는 무료 등급 하나만 남습니다.

### 주제 제한이 있나요?

아니요. Gordon은 Docker 주제로 제한되지 않습니다. 다만 Docker가 콘텐츠와 파일 접근에 대한 보호 조치를 적용하므로 일부 요청은 거절될 수 있습니다.

### `docker ai` 명령이 바뀌나요?

아니요. 이 명령은 계속 사용할 수 있으며 Docker Desktop과 같은 한도와 한도 도달 메시지가 적용됩니다.

### Docker Hub와 문서의 Gordon도 같은 방식으로 동작하나요?

아니요. 이 변경은 Docker Desktop의 Gordon에 적용되며 Docker Hub나 Docker 문서의 Gordon에는 적용되지 않습니다.

## Docker Business 조직을 관리하는 경우

### Gordon에 대한 관리자 제어가 바뀌나요?

아니요. 조직 관리자는 Settings Management를 통해 Gordon에 대한 접근을 계속 제어할 수 있습니다.

Docker Business 조직의 경우 Docker Desktop과 CLI의 Gordon은 기본적으로 비활성화되어 있습니다. 사용하려면 Docker 지원팀이 Gordon을 활성화하고 조직 관리자가 Settings Management를 통해 사용하도록 설정해야 합니다. [Gordon 사전 요구 사항](index.md#prerequisites)을 참고하세요.

이러한 제어는 Docker Hub나 Docker 문서의 Gordon을 비활성화하지 않습니다.

## 도움말

### 어디에서 도움을 받을 수 있나요?

[Docker 지원팀](https://www.docker.com/support/)에 문의하고, 질문이 올바르게 전달되도록 "Gordon plan change"를 언급하세요.
