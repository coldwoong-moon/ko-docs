<!-- 원문: https://docs.github.com/en/actions/concepts/workflows-and-actions/notifications-for-workflow-runs | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 워크플로 실행 알림

자신이 트리거한 워크플로 실행에 대한 알림을 구독할 수 있습니다.

GitHub Actions의 이메일 또는 웹 알림을 활성화하면 자신이 트리거한 워크플로 실행이 완료될 때 알림을 받습니다. 알림에는 워크플로 실행의 상태(성공, 실패, 중립, 취소된 실행 포함)가 들어 있습니다. 워크플로 실행이 실패했을 때만 알림을 받도록 선택할 수도 있습니다. 알림을 활성화하거나 비활성화하는 방법에 대한 자세한 내용은 [알림 소개](https://docs.github.com/en/subscriptions-and-notifications/concepts/about-notifications)를 참고하세요.

예약된 워크플로의 알림은 워크플로를 처음 만든 사용자에게 전송됩니다.

- 다른 사용자가 워크플로 파일의 `schedule` 이벤트에서 cron 구문을 업데이트하면 이후 알림은 그 사용자에게 전송됩니다.
- 예약된 워크플로를 비활성화했다가 다시 활성화하면, 알림은 cron 구문을 마지막으로 수정한 사용자가 아니라 워크플로를 다시 활성화한 사용자에게 전송됩니다.

리포지토리의 Actions 탭에서도 워크플로 실행의 상태를 볼 수 있습니다. 자세한 내용은 [워크플로 실행 관리하기](../../how-tos/manage-workflow-runs/index.md)를 참고하세요.
