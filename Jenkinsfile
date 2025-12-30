pipeline {
    agent any

    environment {
        PROJECT_NAME = "wealthwise"
        DOCKER_COMPOSE_DEV = "docker-compose.dev.yml"
        DOCKER_COMPOSE_PROD = "docker-compose.prod.yml"
    }

    stages {

        stage('Checkout Code') {
            steps {
                git branch: 'main',
                    url: 'https://github.com/ufuos/wealthwise.git'
            }
        }

        stage('Backend Tests') {
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_DEV run backend \
                python manage.py test
                '''
            }
        }

        stage('Build Docker Images') {
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_DEV build
                '''
            }
        }

        stage('Deploy to Production') {
            when {
                branch 'main'
            }
            steps {
                sh '''
                docker compose -f $DOCKER_COMPOSE_PROD down
                docker compose -f $DOCKER_COMPOSE_PROD up -d --build
                '''
            }
        }
    }

    post {
        success {
            echo '✅ WealthWise deployed successfully!'
        }
        failure {
            echo '❌ Deployment failed. Check logs.'
        }
    }
}
