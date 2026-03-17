from pathlib import Path
import logging
from fastapi_mail import ConnectionConfig, FastMail, MessageSchema, MessageType
from app.core.config import settings

logger = logging.getLogger(__name__)

# Configuración de FastMail utilizando las variables de entorno
conf = ConnectionConfig(
    MAIL_USERNAME=settings.SMTP_USER,
    MAIL_PASSWORD=settings.SMTP_PASSWORD,
    MAIL_FROM=settings.EMAILS_FROM_EMAIL,
    MAIL_SERVER=settings.SMTP_HOST,
    MAIL_PORT=settings.SMTP_PORT,
    MAIL_STARTTLS=settings.SMTP_TLS,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
    VALIDATE_CERTS=True,
    TEMPLATE_FOLDER=Path(__file__).resolve().parent.parent / "templates" / "email"
)

class EmailService:
    # Método privado para enviar el correo utilizando FastMail
    async def _send(self, message: MessageSchema, template_name: str):
        fm = FastMail(conf)
        try:
            await fm.send_message(message, template_name=template_name)
        except Exception as exc:
            logger.error("Error enviando email %s: %s", template_name, exc)

    # Método público para enviar el correo de verificación de cuenta
    async def send_verification_email(self, email: str, token: str):
        message = MessageSchema(
            subject="Verificación de cuenta en AuthSystem Pro",
            recipients=[email],
            template_body={"token": token, "email": email},
            subtype=MessageType.html,
        )
        
        await self._send(message, template_name="verification.html")

    # Método público para enviar el correo de restablecimiento de contraseña
    async def send_reset_password_email(self, email: str, token: str):
        message = MessageSchema(
            subject="Restablecimiento de contraseña en AuthSystem Pro",
            recipients=[email],
            template_body={"token": token, "email": email},
            subtype=MessageType.html,
        )

        await self._send(message, template_name="reset_password.html")

email_service = EmailService()