<!-- 원문: https://docs.github.com/en/actions/how-tos/create-and-publish-actions/set-exit-codes | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# 액션의 종료 코드 설정하기

종료 코드를 사용해 액션의 상태를 설정할 수 있습니다. GitHub는 액션의 통과 또는 실패를 나타내는 상태를 표시합니다.

## 종료 코드 정보

GitHub는 종료 코드를 사용해 액션의 검사 실행 상태를 설정합니다. 상태는 `success` 또는 `failure`일 수 있습니다.

| 종료 상태 | 검사 실행 상태 | 설명 |
| ------------|------------------|------------ |
| `0` | `success` | 액션이 성공적으로 완료되었으며 이 액션에 의존하는 다른 태스크를 시작할 수 있습니다. |
| 0이 아닌 값(0을 제외한 모든 정수)| `failure` | 다른 모든 종료 코드는 액션이 실패했음을 나타냅니다. 액션이 실패하면 동시에 실행 중인 모든 액션이 취소되고 이후의 액션은 건너뜁니다. 검사 실행과 검사 도구 모음은 모두 `failure` 상태가 됩니다. |

## JavaScript 액션에서 실패 종료 코드 설정하기

JavaScript 액션을 만드는 경우 액션 툴킷 [`@actions/core`](https://github.com/actions/toolkit/tree/main/packages/core) 패키지를 사용해 메시지를 로그에 기록하고 실패 종료 코드를 설정할 수 있습니다. 예를 들면 다음과 같습니다.

```javascript
try {
  // something
} catch (error) {
  core.setFailed(error.message);
}
```

자세한 내용은 [JavaScript 액션 만들기](../../tutorials/create-actions/create-a-javascript-action.md)를 참고하세요.

## Docker 컨테이너 액션에서 실패 종료 코드 설정하기

Docker 컨테이너 액션을 만드는 경우 `entrypoint.sh` 스크립트에서 실패 종료 코드를 설정할 수 있습니다. 예를 들면 다음과 같습니다.

```shell
if <condition> ; then
  echo "Game over!"
  exit 1
fi
```

자세한 내용은 [Docker 컨테이너 액션 만들기](../../tutorials/use-containerized-services/create-a-docker-container-action.md)를 참고하세요.
