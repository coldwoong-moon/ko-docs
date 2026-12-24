<!-- 원문: https://docs.docker.com/offload/v1/usage/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Offload v1 사용량

**구독:** Docker Offload, Docker Teams or Business subscription<br>
**요구 사항:** Docker Desktop

Docker Home의 **Offload activity** 페이지에서는 Docker Offload v1의 사용자 활동과 세션 지표를 확인할 수 있습니다.

사용량을 모니터링하려면 다음과 같이 합니다.

1. [Docker Home](https://app.docker.com/)에 로그인합니다.
2. 여러 조직에 접근할 수 있다면 Docker Offload v1 구독과 연결된 조직을 선택합니다.
3. **Offload** > **Offload activity**를 선택합니다.

### 개요 지표

페이지 상단의 주요 지표는 Docker Offload v1 사용량을 요약합니다.

- **Total duration**: Offload 세션에서 보낸 총 시간
- **Average duration**: Offload 세션당 평균 시간
- **Total sessions**: Offload 세션의 총 개수
- **Unique images used**: 여러 세션에서 사용된 고유 컨테이너 이미지의 수
- **Unique users**: Docker Offload v1 세션의 서로 다른 사용자 수

### 데이터 필터링하고 내보내기

다음 기준으로 Offload 활동 데이터를 필터링할 수 있습니다.

- **Period**: 미리 설정된 기간을 선택하거나 사용자 지정 날짜 범위를 선택합니다.
- **Users**: 조직 소유자와 분석 권한이 있는 구성원은 특정 사용자로 필터링할 수 있습니다.
- **Additional Filters**: 활성 세션과 세션 시간으로 필터링합니다.

**Download CSV** 버튼을 선택하여 세션 데이터를 내보냅니다. 내보낸 파일에는 다음이 포함됩니다.

- 세션 ID
- 사용자 이름
- 이미지
- 시작 시간
- 종료 시간
- 지속 시간(초)
- 상태
- 컨테이너 수

CSV 내보내기에는 선택한 날짜 범위와 사용자 필터에 해당하는 데이터가 포함되므로, 현재 보고 있는 내용을 그대로 다운로드할 수 있습니다.

### 활동 카드

다음 카드는 Docker Offload v1 사용량에 대한 인사이트를 제공합니다.

- **Offload usage**: 시간에 따른 사용량 추세와 클라우드 자원 소비 패턴을 표시합니다.
- **Popular images**: Docker Offload v1 세션에서 가장 자주 사용된 상위 4개 컨테이너 이미지를 표시합니다. 카드를 선택하면 더 많은 이미지를 볼 수 있습니다.
- **Top Offload users**: 세션 수와 지속 시간 기준 상위 4명의 사용자를 표시합니다. 카드를 선택하면 더 많은 사용자를 볼 수 있습니다.

### Offload 세션

활동 카드 다음에는 Offload 세션의 상세 목록이 나타납니다. 이 목록은 다음과 같습니다.

- 현재 활성 상태인 세션이 맨 앞에 표시됩니다.
- 시작 시간, 지속 시간, 사용된 이미지, 사용자 정보 등 세션 세부 정보를 표시합니다.
- 앞에서 설명한 날짜 및 사용자 필터로 필터링할 수 있습니다.
- 조직 전체 분석 권한이 있으면 **Offload sessions**를, 자신의 데이터만 보는 경우 **My Offload sessions**를 표시합니다.

세션을 선택하면 측면 패널에서 자세한 내용을 볼 수 있습니다.
