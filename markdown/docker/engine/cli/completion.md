<!-- 원문: https://docs.docker.com/engine/cli/completion/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자동 완성

`docker completion` 명령을 사용해 Docker CLI의 셸 자동 완성 스크립트를 생성할 수 있습니다. 자동 완성 스크립트를 사용하면 터미널에 입력하면서 `<Tab>`을 누를 때 명령, 플래그, Docker 객체(컨테이너와 볼륨 이름 등)의 단어를 자동 완성할 수 있습니다.

다음 셸의 자동 완성 스크립트를 생성할 수 있습니다.

- [Bash](#bash)
- [Zsh](#zsh)
- [fish](#fish)

## Bash

Bash에서 Docker CLI 자동 완성을 사용하려면 먼저 셸 자동 완성을 위한 여러 Bash 함수가 들어 있는 `bash-completion` 패키지를 설치해야 합니다.

```bash
# Install using APT:
sudo apt install bash-completion

# Install using Homebrew (Bash version 4 or later):
brew install bash-completion@2
# Homebrew install for older versions of Bash:
brew install bash-completion

# With pacman:
sudo pacman -S bash-completion
```

`bash-completion`을 설치한 뒤 셸 구성 파일(이 예에서는 `.bashrc`)에서 스크립트를 소싱합니다.

```bash
# On Linux:
cat <<EOT >> ~/.bashrc
if [ -f /etc/bash_completion ]; then
    . /etc/bash_completion
fi
EOT

# On macOS / with Homebrew:
cat <<EOT >> ~/.bash_profile
[[ -r "$(brew --prefix)/etc/profile.d/bash_completion.sh" ]] && . "$(brew --prefix)/etc/profile.d/bash_completion.sh"
EOT
```

그리고 셸 구성을 다시 로드합니다.

```console
$ source ~/.bashrc
```

이제 `docker completion` 명령을 사용해 Bash 자동 완성 스크립트를 생성할 수 있습니다.

```console
$ mkdir -p ~/.local/share/bash-completion/completions
$ docker completion bash > ~/.local/share/bash-completion/completions/docker
```

## Zsh

`FPATH`를 사용해 자동 완성을 소싱할 수 있으면 Zsh [자동 완성 시스템](http://zsh.sourceforge.net/Doc/Release/Completion-System.html)이 나머지를 처리합니다.

Oh My Zsh를 사용한다면 `~/.oh-my-zsh/completions` 디렉터리에 자동 완성 스크립트를 저장해 `~/.zshrc`를 수정하지 않고 자동 완성을 설치할 수 있습니다.

```console
$ mkdir -p ~/.oh-my-zsh/completions
$ docker completion zsh > ~/.oh-my-zsh/completions/_docker
```

Oh My Zsh를 사용하지 않는다면 원하는 디렉터리에 자동 완성 스크립트를 저장하고 `.zshrc`에서 그 디렉터리를 `FPATH`에 추가합니다.

```console
$ mkdir -p ~/.docker/completions
$ docker completion zsh > ~/.docker/completions/_docker
```

```console
$ cat <<"EOT" >> ~/.zshrc
FPATH="$HOME/.docker/completions:$FPATH"
autoload -Uz compinit
compinit
EOT
```

## Fish

fish 셸은 [자동 완성 시스템](https://fishshell.com/docs/current/#tab-completion)을 기본적으로 지원합니다. Docker 명령의 자동 완성을 활성화하려면 자동 완성 스크립트를 fish 셸의 `completions/` 디렉터리에 복사하거나 심볼릭 링크를 만듭니다.

```console
$ mkdir -p ~/.config/fish/completions
$ docker completion fish > ~/.config/fish/completions/docker.fish
```
