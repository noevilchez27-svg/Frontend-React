import React from 'react';

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
    confirmText?: string;
    cancelText?: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
    isOpen,
    title,
    message,
    onConfirm,
    onCancel,
    confirmText = 'Eliminar',
    cancelText = 'Cancelar',
}) => {
    if (!isOpen) return null;

    // 1. Contenedor principal: Fija la posición en toda la ventana.
    // Usamos z-50 para que esté en la capa más alta.
    const containerClasses = "fixed inset-0 z-50 flex items-center justify-center p-4";

    // 2. Overlay (Fondo oscuro): Cubre todo el fondo, pero es transparente.
    // Usamos z-40 (justo debajo del z-50 del modal) y la opacidad correcta.
    const overlayClasses = "fixed inset-0 bg-black/50 transition-opacity duration-300 ease-out z-40";

    // 3. Contenido del Modal (La caja blanca CLARA). 
    // Usamos z-50 y relative para garantizar que esté por encima.
    const modalContentClasses = "relative z-50 bg-white rounded-xl shadow-2xl max-w-sm w-full p-6 transform transition-all duration-300 ease-out";

    // 4. Clases de los Botones
    const buttonBaseClasses = "flex-1 px-4 py-2 rounded-lg font-medium transition-colors text-base";
    const cancelButtonClasses = `${buttonBaseClasses} bg-gray-200 text-gray-800 hover:bg-gray-300`;
    const confirmButtonClasses = `${buttonBaseClasses} bg-red-600 text-white hover:bg-red-700`;


    return (
        // Usamos el 'div' que centra el modal (sin el overlay en él)
        <div className={containerClasses}>

            {/* Overlay: Fondo oscuro. Esto se renderiza primero. */}
            {/* La opacidad del 50% garantiza que el fondo de la página sea notablemente gris. */}
            <div className={overlayClasses} onClick={onCancel}></div>

            {/* Modal: La caja blanca CLARA. Debe ser el segundo elemento. */}
            <div className={modalContentClasses} onClick={(e) => e.stopPropagation()}>

                <div className="text-center">
                    {/* Icono de Alerta Roja */}
                    <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                        <svg
                            className="h-6 w-6 text-red-600"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
                            />
                        </svg>
                    </div>

                    {/* Título y Mensaje */}
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        {title}
                    </h3>
                    <p className="text-sm text-gray-600 mb-6">
                        {message}
                    </p>

                    {/* Botones */}
                    <div className="flex justify-center gap-3">
                        <button
                            type="button"
                            onClick={onCancel}
                            className={cancelButtonClasses}
                        >
                            {cancelText}
                        </button>
                        <button
                            type="button"
                            onClick={onConfirm}
                            className={confirmButtonClasses}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;