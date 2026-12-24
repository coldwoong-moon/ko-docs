<!-- 원문: https://deepeval.com/docs/data-privacy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 데이터 개인정보 보호

Confident AI 팀은 데이터 보안을 중요하게 생각합니다. 이 페이지에서는 `deepeval`이 로컬에서 수집하는 내용과 Confident AI로 전송된 데이터가 저장되는 방식을 다룹니다.

!!! danger "Danger"
    실수로 민감한 데이터를 보냈을 수 있다고 생각되면 언제든지 **즉시 support@confident-ai.com으로 이메일을 보내 데이터 삭제를 요청하세요.**

## `deepeval`을 사용할 때의 개인정보 보호

기본적으로 `deepeval`은 **PostHog**를 사용해 매우 기본적인 원격 측정 데이터만 추적합니다. 구체적으로 다음을 수집합니다.

- 이벤트 이름(예: 평가 시작/완료)
- 사용한 지표 이름
- 평가가 Jupyter 노트북에서 실행 중인지 여부
- 어떤 [로컬 저장소 백엔드](evaluation-local-backend-storage.md)가 설정되어 있는지(`json` 또는 `sqlite`). 저장된 결과는 절대 수집하지 않습니다
- 무작위로 생성된 익명 UUID(사용자나 회사의 신원 없음)
- 공용 IP 주소(대략적인 지역 분석에만 사용)

개인 식별 정보는 명시적으로 제외됩니다. 언제든지 모든 원격 측정을 거부할 수 있습니다.

```bash
export DEEPEVAL_TELEMETRY_OPT_OUT=1
```

이 데이터가 전송되는 곳은 PostHog뿐입니다. `deepeval`은 비정상 종료나 예외를 어디에도 보고하지 않습니다.

## Confident AI를 사용할 때의 개인정보 보호

Confident AI로 전송된 모든 데이터는 AWS에서 호스팅되는 비공개 클라우드의 데이터베이스에 안전하게 저장됩니다(조직이 VIP 요금제를 사용하는 경우 제외). **저장한 데이터에 접근할 수 있는 주체는 해당 조직뿐입니다.**

규정 준수 관점에서 데이터 보안에 대한 우려가 여전히 있을 수 있음을 이해합니다. 더 엄격한 규정 준수 요구 사항은 [Confident AI 요금제](https://www.confident-ai.com/pricing)를 참고하세요.
